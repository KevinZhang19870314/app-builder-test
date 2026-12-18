// 健身房业务的查询：课程表、看板统计、会员预约记录、课程名单、预约列表。
import 'server-only'
import { and, asc, between, count, desc, eq, gte, ilike, inArray, ne, or, sql, type SQL } from 'drizzle-orm'
import { db } from '@/kit/db'
import { addDays, todayStr, weekStart } from '@/features/gym/dates'
import { SEAT_STATUSES } from '@/features/gym/options'
import { bookings, courses, memberRecords, members, renewalOrders } from '@/server/db/schema'

export type Course = typeof courses.$inferSelect
export type Member = typeof members.$inferSelect
export type CourseWithSeats = Course & { booked: number }

/** 每节课已占用的名额（已预约 + 已签到 + 缺席）。 */
async function seatCounts(courseIds: number[]): Promise<Map<number, number>> {
  if (!courseIds.length) return new Map()
  const rows = await (await db()).select({ courseId: bookings.courseId, n: count() }).from(bookings)
    .where(and(inArray(bookings.courseId, courseIds), inArray(bookings.status, [...SEAT_STATUSES])))
    .groupBy(bookings.courseId)
  return new Map(rows.map(r => [r.courseId, Number(r.n)]))
}

export async function coursesBetween(from: string, to: string): Promise<CourseWithSeats[]> {
  const rows = await (await db()).select().from(courses)
    .where(between(courses.date, from, to)).orderBy(asc(courses.date), asc(courses.startTime))
  const seats = await seatCounts(rows.map(r => r.id))
  return rows.map(r => ({ ...r, booked: seats.get(r.id) ?? 0 }))
}

export async function courseWithSeats(id: number): Promise<CourseWithSeats | null> {
  const [row] = await (await db()).select().from(courses).where(eq(courses.id, id))
  if (!row) return null
  const seats = await seatCounts([id])
  return { ...row, booked: seats.get(id) ?? 0 }
}

/** 有效会员：状态有效且未过期。 */
const activeMember = (today: string) => and(eq(members.status, 'active'), gte(members.endDate, today))

export async function dashboardData() {
  const d = await db()
  const today = todayStr()
  const monday = weekStart(today)
  const sunday = addDays(monday, 6)
  const [todayCourses, [active], expiring, weekRows] = await Promise.all([
    coursesBetween(today, today),
    d.select({ n: count() }).from(members).where(activeMember(today)),
    d.select().from(members).where(and(eq(members.status, 'active'), between(members.endDate, today, addDays(today, 7)))).orderBy(asc(members.endDate)),
    d.select({ date: courses.date, status: bookings.status, n: count() }).from(bookings)
      .innerJoin(courses, eq(bookings.courseId, courses.id))
      .where(and(between(courses.date, monday, sunday), ne(bookings.status, 'cancelled')))
      .groupBy(courses.date, bookings.status),
  ])
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const trend = week.map(date => {
    const rows = weekRows.filter(r => r.date === date)
    return {
      date,
      booked: rows.reduce((s, r) => s + Number(r.n), 0),
      checkedIn: rows.filter(r => r.status === 'checked_in').reduce((s, r) => s + Number(r.n), 0),
    }
  })
  return {
    today,
    todayCourses,
    todayBookings: todayCourses.reduce((s, c) => s + c.booked, 0),
    activeMembers: Number(active.n),
    expiring,
    trend,
  }
}

export async function memberBookings(memberId: number) {
  return (await db()).select({
    id: bookings.id,
    status: bookings.status,
    bookingDate: bookings.bookingDate,
    courseId: courses.id,
    courseName: courses.name,
    courseType: courses.type,
    date: courses.date,
    startTime: courses.startTime,
    coach: courses.coach,
    room: courses.room,
  }).from(bookings).innerJoin(courses, eq(bookings.courseId, courses.id))
    .where(eq(bookings.memberId, memberId))
    .orderBy(desc(courses.date), desc(courses.startTime))
}

export async function courseRoster(courseId: number) {
  return (await db()).select({
    id: bookings.id,
    status: bookings.status,
    bookingDate: bookings.bookingDate,
    memberId: members.id,
    memberName: members.name,
    phone: members.phone,
    cardType: members.cardType,
    remainingTimes: members.remainingTimes,
  }).from(bookings).innerJoin(members, eq(bookings.memberId, members.id))
    .where(eq(bookings.courseId, courseId))
    .orderBy(asc(bookings.id))
}

export type BookingRow = Awaited<ReturnType<typeof listBookings>>['rows'][number]

export async function listBookings({ q = '', status = '', date = '', page = 1, pageSize = 15 }: { q?: string, status?: string, date?: string, page?: number, pageSize?: number }) {
  const d = await db()
  const conds: (SQL | undefined)[] = []
  if (q) conds.push(or(ilike(members.name, `%${q}%`), ilike(members.phone, `%${q}%`), ilike(courses.name, `%${q}%`)))
  if (status) conds.push(eq(bookings.status, status))
  if (date) conds.push(eq(courses.date, date))
  const where = conds.length ? and(...conds) : undefined
  const base = () => d.select({
    id: bookings.id,
    status: bookings.status,
    bookingDate: bookings.bookingDate,
    memberId: members.id,
    memberName: members.name,
    cardType: members.cardType,
    remainingTimes: members.remainingTimes,
    courseId: courses.id,
    courseName: courses.name,
    date: courses.date,
    startTime: courses.startTime,
    coach: courses.coach,
  }).from(bookings).innerJoin(members, eq(bookings.memberId, members.id)).innerJoin(courses, eq(bookings.courseId, courses.id))
  const [rows, [{ total }]] = await Promise.all([
    base().where(where).orderBy(desc(courses.date), desc(courses.startTime), desc(bookings.id)).limit(pageSize).offset((Math.max(page, 1) - 1) * pageSize),
    d.select({ total: count() }).from(bookings).innerJoin(members, eq(bookings.memberId, members.id)).innerJoin(courses, eq(bookings.courseId, courses.id)).where(where),
  ])
  return { rows, total: Number(total), page, pageSize }
}

/** 新建预约表单的选项：全部会员、今天起 14 天内的课程。 */
export async function bookingFormOptions() {
  const today = todayStr()
  const [allMembers, upcoming] = await Promise.all([
    (await db()).select().from(members).orderBy(asc(members.name)),
    coursesBetween(today, addDays(today, 14)),
  ])
  return { today, members: allMembers, courses: upcoming }
}

export async function listMembers({ q = '', status = '', page = 1, pageSize = 15 }: { q?: string, status?: string, page?: number, pageSize?: number }) {
  const d = await db()
  const conds: (SQL | undefined)[] = []
  if (q) conds.push(or(ilike(members.name, `%${q}%`), ilike(members.phone, `%${q}%`)))
  if (status) conds.push(eq(members.status, status))
  const where = conds.length ? and(...conds) : undefined
  const [list, [{ total }]] = await Promise.all([
    d.select().from(members).where(where).orderBy(desc(members.id)).limit(pageSize).offset((Math.max(page, 1) - 1) * pageSize),
    d.select({ total: count() }).from(members).where(where),
  ])
  const visits = await lastVisits(list.map(m => m.id))
  const rows = list.map(m => ({ ...m, lastVisitAt: visits.get(m.id) ?? null }))
  return { rows, total: Number(total), page, pageSize }
}

/** 最近到店时间：每位会员最近一次「已签到」预约对应课程的上课时间（YYYY-MM-DD HH:MM），一次分组查询算出整页。 */
async function lastVisits(memberIds: number[]): Promise<Map<number, string>> {
  if (!memberIds.length) return new Map()
  const rows = await (await db()).select({
    memberId: bookings.memberId,
    at: sql<string>`max(${courses.date}::text || ' ' || ${courses.startTime})`,
  }).from(bookings).innerJoin(courses, eq(bookings.courseId, courses.id))
    .where(and(inArray(bookings.memberId, memberIds), eq(bookings.status, 'checked_in')))
    .groupBy(bookings.memberId)
  return new Map(rows.map(r => [r.memberId, r.at]))
}

export async function deleteMemberCascade(id: number) {
  await (await db()).transaction(async tx => {
    await tx.delete(bookings).where(eq(bookings.memberId, id))
    await tx.delete(memberRecords).where(eq(memberRecords.memberId, id))
    await tx.delete(renewalOrders).where(eq(renewalOrders.memberId, id))
    await tx.delete(members).where(eq(members.id, id))
  })
}

export async function deleteCourseCascade(id: number) {
  await (await db()).transaction(async tx => {
    await tx.delete(bookings).where(eq(bookings.courseId, id))
    await tx.delete(courses).where(eq(courses.id, id))
  })
}
