// 锁定文件：请勿修改。数据库连接。
//
// 两种模式，只看 DATABASE_URL：
//   有值 → 外部模式：连这个地址（由 Loopool 凭据注入）
//   没值 → 内置模式：连容器内（或 npm run dev 启动的）PostgreSQL 18
import 'server-only'
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { connection } from 'next/server'
import { Pool } from 'pg'
import * as appSchema from '@/server/db/schema'
import * as kitSchema from './schema'

export const schema = { ...kitSchema, ...appSchema }
export type Db = NodePgDatabase<typeof schema>

export type DbMode = 'external' | 'embedded'

export function dbMode(): DbMode {
  return process.env.DATABASE_URL ? 'external' : 'embedded'
}

function databaseUrl(): string {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL
  return process.env.KIT_EMBEDDED_DATABASE_URL || 'postgresql://postgres@127.0.0.1:5432/app'
}

const g = globalThis as unknown as { __kitDb?: Db, __kitPool?: Pool }

/** 不经过请求上下文的连接，只给启动流程和脚本用。 */
export function rawDb(): Db {
  if (!g.__kitDb) {
    g.__kitPool = new Pool({ connectionString: databaseUrl(), max: 10 })
    g.__kitDb = drizzle(g.__kitPool, { schema })
  }
  return g.__kitDb
}

/** 页面、接口、Server Action 里用这个：await db() */
export async function db(): Promise<Db> {
  // 读数据库的页面必须按请求渲染，不能在构建时预渲染（构建时没有数据库）。
  await connection()
  return rawDb()
}
