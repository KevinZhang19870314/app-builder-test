import { boolean, date, integer, numeric, pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core'
// 业务数据表（可改）。改完运行 npm run db:generate 生成迁移，重启后自动执行。
// 注意：这个文件只能用相对路径或包名导入，不能用 @/ 别名（drizzle-kit 不认）。

// 会员（npm run gen:entity 生成）
export const members = pgTable('members', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 200 }).notNull(),
  phone: varchar('phone', { length: 50 }),
  cardType: varchar('card_type', { length: 50 }).notNull(),
  startDate: date('start_date', { mode: 'string' }),
  endDate: date('end_date', { mode: 'string' }),
  remainingTimes: integer('remaining_times'),
  status: varchar('status', { length: 50 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// 课程（npm run gen:entity 生成）
export const courses = pgTable('courses', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 200 }).notNull(),
  type: varchar('type', { length: 50 }).notNull(),
  coach: varchar('coach', { length: 200 }),
  date: date('date', { mode: 'string' }).notNull(),
  startTime: varchar('start_time', { length: 200 }).notNull(),
  duration: integer('duration'),
  capacity: integer('capacity').notNull(),
  room: varchar('room', { length: 200 }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// 预约（npm run gen:entity 生成）
export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  memberId: integer('member_id').notNull(),
  courseId: integer('course_id').notNull(),
  bookingDate: date('booking_date', { mode: 'string' }),
  status: varchar('status', { length: 50 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// 会员流水：开卡、续卡、充值次数（有金额），签到扣次、手动调整（次数变化）。会员详情页按它显示消费记录和次数变化。
export const memberRecords = pgTable('member_records', {
  id: serial('id').primaryKey(),
  memberId: integer('member_id').notNull(),
  kind: varchar('kind', { length: 50 }).notNull(),
  amount: numeric('amount', { precision: 14, scale: 2 }),
  timesDelta: integer('times_delta'),
  timesAfter: integer('times_after'),
  note: varchar('note', { length: 200 }),
  occurredOn: date('occurred_on', { mode: 'string' }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
