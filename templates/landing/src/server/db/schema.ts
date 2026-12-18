// 业务数据表（可改）。改完运行 npm run db:generate 生成迁移，重启后自动执行。
// 注意：这个文件只能用相对路径或包名导入，不能用 @/ 别名（drizzle-kit 不认）。
// 例：加一个报名表 → npm run gen:entity -- signups 报名 name:text:姓名:required phone:phone:电话:required company:text:公司
import { boolean, date, integer, numeric, pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core'
