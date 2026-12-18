// 锁定文件：请勿修改。npm run dev：规则检查 → （没有 DATABASE_URL 时）启动内置 PostgreSQL 18 → next dev。
// 固定监听 127.0.0.1:5173，供 cloudflared 隧道做实时预览。
//
// 开发时的内置数据库用 PGlite（编译成 WASM 的 PostgreSQL 18.7，和镜像里的版本一致）：
// 它跑在 Node 进程里，不需要系统用户、不需要 root 特权，Loopool 沙箱里也能启动。
// 打出来的镜像（docker/Dockerfile）用的是真正的 PostgreSQL 18，见 docker/entrypoint.sh。
import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { ROOT } from './lib.mjs'

const guard = spawnSync(process.execPath, [join(ROOT, 'scripts/guard.mjs')], { stdio: 'inherit' })
if (guard.status !== 0) process.exit(guard.status ?? 1)

const PORT = 54329
const env = { ...process.env, KIT_UPLOAD_DIR: process.env.KIT_UPLOAD_DIR || join(ROOT, '.demo-kit/uploads') }
let pglite
let socketServer

if (!process.env.DATABASE_URL) {
  const { PGlite } = await import('@electric-sql/pglite')
  const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket')
  const dataDir = join(ROOT, '.demo-kit/pgdata')
  mkdirSync(dataDir, { recursive: true })
  pglite = await PGlite.create(dataDir)
  socketServer = new PGLiteSocketServer({ db: pglite, host: '127.0.0.1', port: PORT, maxConnections: 20 })
  await socketServer.start()
  env.KIT_EMBEDDED_DATABASE_URL = `postgresql://postgres@127.0.0.1:${PORT}/postgres`
  const { rows } = await pglite.query('show server_version')
  console.log(`[demo-kit] 内置 PostgreSQL ${rows[0]?.server_version ?? ''} 已启动（数据在 .demo-kit/pgdata，删掉这个目录即可重置）`)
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
  await socketServer?.stop().catch(() => {})
  await pglite?.close().catch(() => {})
  process.exit(code)
}
process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))
child.on('exit', code => stop(code ?? 0))
