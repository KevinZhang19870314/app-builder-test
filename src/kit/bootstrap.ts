// 锁定文件：请勿修改。服务启动时执行一次：检查变量 → 执行迁移 → 灌种子数据。
import 'server-only'
import { randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { eq, sql } from 'drizzle-orm'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { dbMode, rawDb } from './db'
import { missingRequiredEnv } from './env'
import { kitSettings } from './schema'

export type KitStatus = {
  ok: boolean
  db: 'external' | 'embedded'
  error?: string
  startedAt: string
}

const g = globalThis as unknown as { __kitStatus?: KitStatus, __kitBoot?: Promise<KitStatus> }

export function kitStatus(): KitStatus {
  return g.__kitStatus ?? { ok: false, db: dbMode(), error: '启动中', startedAt: new Date().toISOString() }
}

export function bootstrap(): Promise<KitStatus> {
  g.__kitBoot ??= run()
  return g.__kitBoot
}

async function run(): Promise<KitStatus> {
  const status: KitStatus = { ok: false, db: dbMode(), startedAt: new Date().toISOString() }
  g.__kitStatus = status
  try {
    const missing = missingRequiredEnv()
    if (missing.length) throw new Error(`缺少必填环境变量：${missing.join('、')}（在 Loopool 凭据管理里配置）`)

    const db = rawDb()
    const folder = join(process.cwd(), 'src/server/db/migrations')
    // 多个进程同时启动时用咨询锁串行，避免重复迁移。
    await db.execute(sql`select pg_advisory_lock(7305)`)
    try {
      if (existsSync(join(folder, 'meta/_journal.json'))) await migrate(db, { migrationsFolder: folder })
      const seeded = await db.select().from(kitSettings).where(eq(kitSettings.key, 'seeded'))
      if (!seeded.length) {
        const { seed } = await import('@/data/seed')
        await seed(db)
        await db.insert(kitSettings).values({ key: 'seeded', value: new Date().toISOString() })
      }
      const secret = await db.select().from(kitSettings).where(eq(kitSettings.key, 'auth_secret'))
      if (!secret.length) {
        await db.insert(kitSettings).values({ key: 'auth_secret', value: randomBytes(32).toString('hex') })
      }
    }
    finally {
      await db.execute(sql`select pg_advisory_unlock(7305)`)
    }
    status.ok = true
    console.log(`[demo-kit] 启动完成，数据库模式：${status.db === 'external' ? '外部（DATABASE_URL）' : '内置 PostgreSQL'}`)
  }
  catch (err) {
    status.error = err instanceof Error ? err.message : String(err)
    console.error(`[demo-kit] 启动失败：${status.error}`)
  }
  return status
}
