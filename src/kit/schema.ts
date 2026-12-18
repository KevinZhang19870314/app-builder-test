// 锁定文件：请勿修改。脚手架自带的表（登录用户、系统设置）。
// 注意：drizzle-kit 读这个文件时不认 @/ 别名，所以这里只能用相对路径或包名导入。
import { pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core'

export const kitUsers = pgTable('kit_users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 200 }).notNull().unique(),
  name: varchar('name', { length: 100 }).notNull(),
  role: varchar('role', { length: 30 }).notNull().default('member'),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const kitSettings = pgTable('kit_settings', {
  key: varchar('key', { length: 100 }).primaryKey(),
  value: text('value').notNull(),
})
