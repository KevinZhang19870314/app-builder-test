// 锁定文件：请勿修改。npm run dev：规则检查 → （没有 DATABASE_URL 时）启动内置 PostgreSQL 18 → next dev。
// 固定监听 127.0.0.1:5173，供 cloudflared 隧道做实时预览。
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { ROOT } from './lib.mjs'

const guard = spawnSync(process.execPath, [join(ROOT, 'scripts/guard.mjs')], { stdio: 'inherit' })
if (guard.status !== 0) process.exit(guard.status ?? 1)

const PORT = 54329
let pg
const env = { ...process.env, KIT_UPLOAD_DIR: process.env.KIT_UPLOAD_DIR || join(ROOT, '.demo-kit/uploads') }

if (!process.env.DATABASE_URL) {
  const { default: EmbeddedPostgres } = await import('embedded-postgres')
  const dataDir = join(ROOT, '.demo-kit/pgdata')
  const fresh = !existsSync(join(dataDir, 'PG_VERSION'))
  mkdirSync(join(ROOT, '.demo-kit'), { recursive: true })
  pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: 'postgres',
    password: 'postgres',
    port: PORT,
    persistent: true,
    // PostgreSQL 不允许以 root 运行：沙箱里是 root 时，由它创建一个 postgres 系统用户来跑。
    createPostgresUser: process.platform !== 'win32' && process.getuid?.() === 0,
    onLog: () => {},
  })
  if (fresh) await pg.initialise()
  await pg.start()
  if (fresh) await pg.createDatabase('app')
  // 内置库只监听本机，口令固定，仅供开发与演示使用。
  env.KIT_EMBEDDED_DATABASE_URL = `postgresql://postgres:${'postgres'}@127.0.0.1:${PORT}/app`
  console.log(`[demo-kit] 内置 PostgreSQL 18 已启动（数据在 .demo-kit/pgdata，删掉这个目录即可重置）`)
}
else {
  console.log('[demo-kit] 使用外部数据库（DATABASE_URL）')
}

const require = createRequire(import.meta.url)
const nextBin = require.resolve('next/dist/bin/next')
const extra = process.argv.slice(2)
const child = spawn(process.execPath, [nextBin, 'dev', '-H', '127.0.0.1', '-p', '5173', ...extra], { stdio: 'inherit', env, cwd: ROOT })

let stopping = false
async function stop(code = 0) {
  if (stopping) return
  stopping = true
  child.kill('SIGTERM')
  if (pg) await pg.stop().catch(() => {})
  process.exit(code)
}
process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))
child.on('exit', code => stop(code ?? 0))
