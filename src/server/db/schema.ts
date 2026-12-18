import { boolean, date, integer, numeric, pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core'
// 业务数据表（可改）。改完运行 npm run db:generate 生成迁移，重启后自动执行。
// 注意：这个文件只能用相对路径或包名导入，不能用 @/ 别名（drizzle-kit 不认）。

// 客户（npm run gen:entity 生成）
export const customers = pgTable('customers', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 200 }).notNull(),
  company: varchar('company', { length: 200 }),
  contact: varchar('contact', { length: 200 }),
  phone: varchar('phone', { length: 50 }),
  email: varchar('email', { length: 200 }),
  level: varchar('level', { length: 50 }).notNull(),
  amount: numeric('amount', { precision: 14, scale: 2 }),
  since: date('since', { mode: 'string' }),
  note: text('note'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// 工单（npm run gen:entity 生成）
export const tickets = pgTable('tickets', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  customer: varchar('customer', { length: 200 }),
  status: varchar('status', { length: 50 }).notNull(),
  priority: varchar('priority', { length: 50 }).notNull(),
  assignee: varchar('assignee', { length: 200 }),
  due: date('due', { mode: 'string' }),
  detail: text('detail'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
