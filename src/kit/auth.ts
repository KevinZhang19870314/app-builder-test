// 锁定文件：请勿修改。登录与会话。
//
// 用法（只能在服务端）：
//   const user = await requireUser()          // 没登录就跳到 /login
//   const admin = await requireUser('admin')  // 角色不对就跳到 /login?denied=1
//   const user = await getUser()              // 没登录返回 null
// 账号存在 kit_users 表，种子账号在 src/data/seed.ts 里定义。
// 要接企业 SSO（OIDC 等）时，在 src/server/ 里实现登录回调，最后调用 startSession(user.id)。
import 'server-only'
import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { eq } from 'drizzle-orm'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from './db'
import { kitSettings, kitUsers } from './schema'

const scrypt = promisify(scryptCb) as (pw: string, salt: string, len: number) => Promise<Buffer>
const COOKIE = 'kit_session'
const MAX_AGE = 60 * 60 * 24 * 7

export type SessionUser = { id: number, email: string, name: string, role: string }

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const hash = await scrypt(password, salt, 32)
  return `scrypt$${salt}$${hash.toString('hex')}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, salt, hex] = stored.split('$')
  if (algo !== 'scrypt' || !salt || !hex) return false
  const hash = await scrypt(password, salt, 32)
  const expected = Buffer.from(hex, 'hex')
  return expected.length === hash.length && timingSafeEqual(expected, hash)
}

let cachedSecret: string | undefined
async function secret(): Promise<string> {
  if (cachedSecret) return cachedSecret
  const rows = await (await db()).select().from(kitSettings).where(eq(kitSettings.key, 'auth_secret'))
  if (!rows[0]) throw new Error('auth_secret 尚未生成，服务可能还在启动')
  cachedSecret = rows[0].value
  return cachedSecret
}

function sign(payload: string, key: string): string {
  return createHmac('sha256', key).update(payload).digest('base64url')
}

/** 为某个用户建立会话（写 cookie）。 */
export async function startSession(userId: number): Promise<void> {
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp: Date.now() + MAX_AGE * 1000 })).toString('base64url')
  const value = `${payload}.${sign(payload, await secret())}`
  const proto = (await headers()).get('x-forwarded-proto')
  ;(await cookies()).set(COOKIE, value, {
    httpOnly: true,
    sameSite: 'lax',
    secure: proto === 'https',
    path: '/',
    maxAge: MAX_AGE,
  })
}

export async function getUser(): Promise<SessionUser | null> {
  const raw = (await cookies()).get(COOKIE)?.value
  if (!raw) return null
  const [payload, mac] = raw.split('.')
  if (!payload || !mac) return null
  const expected = sign(payload, await secret())
  if (expected.length !== mac.length || !timingSafeEqual(Buffer.from(expected), Buffer.from(mac))) return null
  const { uid, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { uid: number, exp: number }
  if (Date.now() > exp) return null
  const rows = await (await db()).select({ id: kitUsers.id, email: kitUsers.email, name: kitUsers.name, role: kitUsers.role })
    .from(kitUsers).where(eq(kitUsers.id, uid))
  return rows[0] ?? null
}

export async function requireUser(role?: string): Promise<SessionUser> {
  const user = await getUser()
  if (!user) redirect('/login')
  if (role && user.role !== role && user.role !== 'admin') redirect('/login?denied=1')
  return user
}

/** 用邮箱和密码登录，成功返回 true。 */
export async function signIn(email: string, password: string): Promise<boolean> {
  const rows = await (await db()).select().from(kitUsers).where(eq(kitUsers.email, email.trim().toLowerCase()))
  const user = rows[0]
  if (!user || !(await verifyPassword(password, user.passwordHash))) return false
  await startSession(user.id)
  return true
}

export async function signOut(): Promise<void> {
  ;(await cookies()).delete(COOKIE)
}
