// 种子数据（可改）：数据库第一次启动时自动写入一次。
import type { Db } from '@/kit/db'

export async function seed(_db: Db) {
  // 落地页默认不需要数据。加了数据表后在这里写入演示数据。
}
