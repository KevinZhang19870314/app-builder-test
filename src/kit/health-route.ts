// 锁定文件：请勿修改。健康检查接口实现。src/app/api/health/route.ts 只需一行：
//   export { GET } from '@/kit/health-route'
import { sql } from 'drizzle-orm'
import { connection } from 'next/server'
import { kitStatus } from './bootstrap'
import { rawDb } from './db'
import { integrationStatus } from './integration'
// 导入一次，让应用里定义的集成都注册进来。
import '@/server/integrations'

export async function GET() {
  // 按请求执行，避免构建时被预渲染成静态结果。
  await connection()
  const status = kitStatus()
  let dbOk = false
  try {
    await rawDb().execute(sql`select 1`)
    dbOk = true
  }
  catch { /* 下面返回 503 */ }
  const ok = status.ok && dbOk
  return Response.json({
    ok,
    db: { mode: status.db, reachable: dbOk },
    error: status.error,
    integrations: integrationStatus().map(i => ({ id: i.id, mode: i.mode, missing: i.missing })),
  }, { status: ok ? 200 : 503 })
}
