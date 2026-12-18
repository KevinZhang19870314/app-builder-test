// 锁定文件：请勿修改。改了数据表（src/server/db/schema.ts）之后运行 npm run db:generate 生成迁移。
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'postgresql',
  schema: ['./src/kit/schema.ts', './src/server/db/schema.ts'],
  out: './src/server/db/migrations',
  // 只生成 SQL 迁移文件，不需要连数据库；迁移在应用启动时自动执行。
})
