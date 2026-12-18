// 预约业务规则：新建（满员、会员有效期、次卡次数校验）、签到（次卡扣 1 次）、取消。
// 所有写操作都在事务里，并锁住相关的课程 / 会员行，避免并发下超卖或重复扣次。
import 'server-only'
import { and, count, eq, inArray, ne, sql } from 'drizzle-orm'
import { db } from '@/kit/db'
import { todayStr } from '@/features/gym/dates'
import { SEAT_STATUSES } from '@/features/gym/options'
import { bookings, courses, memberRecords, members } from '@/server/db/schema'

export type BookingResult = { ok: true, id: number, message: string } | { ok: false, error: string }

class BookingError extends Error {}

export async function createBooking(memberId: number, courseId: number): Promise<BookingResult> {
  if (!Number.isInteger(memberId) || memberId <= 0) return { ok: false, error: '请选择会员' }
  if (!Number.isInteger(courseId) || courseId <= 0) return { ok: false, error: '请选择课程' }
  const today = todayStr()
  try {
    return await (await db()).transaction(async tx => {
      const [course] = await tx.select().from(courses).where(eq(courses.id, courseId)).for('update')
      if (!course) throw new BookingError('课程不存在或已删除')
      if (course.date < today) throw new BookingError('这节课已经结束，不能再预约')

      const [member] = await tx.select().from(members).where(eq(members.id, memberId)).for('update')
      if (!member) throw new BookingError('会员不存在或已删除')
      if (member.status === 'frozen') throw new BookingError(`${member.name} 的会员卡已冻结，请先解冻`)
      if (member.status !== 'active') throw new BookingError(`${member.name} 的会员卡已过期，请先续卡`)
      if (!member.endDate || member.endDate < today) throw new BookingError(`${member.name} 的会员卡已于 ${member.endDate ?? '—'} 到期，请先续卡`)
      if (member.endDate < course.date) throw new BookingError(`${member.name} 的会员卡 ${member.endDate} 到期，早于上课日期 ${course.date}`)
      if (member.cardType === 'times' && (member.remainingTimes ?? 0) <= 0) throw new BookingError(`${member.name} 的次卡已用完，请先充值次数`)

      const [dup] = await tx.select({ id: bookings.id }).from(bookings)
        .where(and(eq(bookings.memberId, memberId), eq(bookings.courseId, courseId), ne(bookings.status, 'cancelled')))
      if (dup) throw new BookingError(`${member.name} 已经约过这节课了`)

      const [{ n }] = await tx.select({ n: count() }).from(bookings)
        .where(and(eq(bookings.courseId, courseId), inArray(bookings.status, [...SEAT_STATUSES])))
      if (n >= course.capacity) throw new BookingError(`「${course.name}」已满员（${n}/${course.capacity}）`)

      const [row] = await tx.insert(bookings).values({ memberId, courseId, bookingDate: today, status: 'booked' }).returning({ id: bookings.id })
      return { ok: true as const, id: row.id, message: `已为 ${member.name} 预约「${course.name}」（${n + 1}/${course.capacity}）` }
    })
  }
  catch (e) {
    if (e instanceof BookingError) return { ok: false, error: e.message }
    throw e
  }
}

export async function checkInBooking(bookingId: number): Promise<BookingResult> {
  try {
    return await (await db()).transaction(async tx => {
      const [b] = await tx.select().from(bookings).where(eq(bookings.id, bookingId)).for('update')
      if (!b) throw new BookingError('预约不存在')
      if (b.status !== 'booked') throw new BookingError('只有「已预约」状态才能签到')
      const [member] = await tx.select().from(members).where(eq(members.id, b.memberId)).for('update')
      if (!member) throw new BookingError('会员不存在或已删除')
      let tail = ''
      if (member.cardType === 'times') {
        const left = member.remainingTimes ?? 0
        if (left <= 0) throw new BookingError(`${member.name} 的次卡已用完，无法签到`)
        await tx.update(members).set({ remainingTimes: sql`${members.remainingTimes} - 1`, updatedAt: new Date() }).where(eq(members.id, member.id))
        const [course] = await tx.select({ name: courses.name, date: courses.date, startTime: courses.startTime }).from(courses).where(eq(courses.id, b.courseId))
        await tx.insert(memberRecords).values({
          memberId: member.id,
          kind: 'checkin',
          timesDelta: -1,
          timesAfter: left - 1,
          note: course ? `${course.name}（${course.date} ${course.startTime}）` : '课程签到',
          occurredOn: todayStr(),
        })
        tail = `，次卡扣 1 次，剩余 ${left - 1} 次`
      }
      await tx.update(bookings).set({ status: 'checked_in', updatedAt: new Date() }).where(eq(bookings.id, bookingId))
      return { ok: true as const, id: bookingId, message: `${member.name} 签到成功${tail}` }
    })
  }
  catch (e) {
    if (e instanceof BookingError) return { ok: false, error: e.message }
    throw e
  }
}

export async function cancelBooking(bookingId: number): Promise<BookingResult> {
  const rows = await (await db()).update(bookings).set({ status: 'cancelled', updatedAt: new Date() })
    .where(and(eq(bookings.id, bookingId), eq(bookings.status, 'booked'))).returning({ id: bookings.id })
  if (!rows.length) return { ok: false, error: '只有「已预约」状态才能取消' }
  return { ok: true, id: bookingId, message: '预约已取消，名额已释放' }
}
