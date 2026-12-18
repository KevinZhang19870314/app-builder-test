// 种子数据（可改）：数据库第一次启动时自动写入一次。
// 改了种子想重新灌：本地删掉 .demo-kit/pgdata 后重启 npm run dev。
// 日期都相对「启动当天」生成：本周和下周的课程、近期到期的会员，演示时总是新鲜的。
// 人名、手机号全部是虚构的（手机号中间四位统一为 0000）。
import type { Db } from '@/kit/db'
import { hashPassword } from '@/kit/auth'
import { kitUsers } from '@/kit/schema'
import { addDays, diffDays, todayStr, weekStart } from '@/features/gym/dates'
import { CARD_PRICES, cardTypeOptions, optionLabel, TIMES_PACK, TIMES_PACK_PRICE } from '@/features/gym/options'
import { bookings, courses, memberRecords, members } from '@/server/db/schema'
import { site } from './site'

type MemberSeed = [name: string, cardType: string, startOffset: number, endOffset: number, remaining: number | null, status: string]

// [姓名, 卡类型, 开卡日（距今天数）, 到期日（距今天数）, 剩余次数, 状态]
const MEMBERS: MemberSeed[] = [
  ['陈先生', 'yearly', -200, 165, null, 'active'],
  ['林女士', 'quarterly', -60, 30, null, 'active'],
  ['王先生', 'monthly', -25, 5, null, 'active'],
  ['李女士', 'times', -40, 140, 8, 'active'],
  ['张先生', 'yearly', -300, 65, null, 'active'],
  ['刘女士', 'monthly', -27, 3, null, 'active'],
  ['杨先生', 'times', -90, 90, 0, 'active'],
  ['赵女士', 'quarterly', -84, 6, null, 'active'],
  ['黄先生', 'yearly', -100, 265, null, 'active'],
  ['周女士', 'monthly', -10, 20, null, 'active'],
  ['吴先生', 'times', -20, 160, 12, 'active'],
  ['徐女士', 'quarterly', -30, 60, null, 'active'],
  ['孙先生', 'monthly', -45, -15, null, 'expired'],
  ['马女士', 'yearly', -380, -15, null, 'expired'],
  ['朱先生', 'quarterly', -95, -5, null, 'expired'],
  ['胡女士', 'yearly', -150, 215, null, 'frozen'],
  ['郭先生', 'monthly', -20, 10, null, 'frozen'],
  ['何女士', 'yearly', -50, 315, null, 'active'],
  ['高先生', 'times', -15, 165, 5, 'active'],
  ['罗女士', 'quarterly', -5, 85, null, 'active'],
]

type CourseSeed = [dayOfWeek: number, name: string, type: string, coach: string, room: string, startTime: string, duration: number, capacity: number]

// 一周的课表（dayOfWeek：0 = 周一），本周和下周各排一遍。
const WEEK: CourseSeed[] = [
  [0, '晨间流瑜伽', 'yoga', '苏教练', '瑜伽室', '07:30', 60, 15],
  [0, '燃脂动感单车', 'spinning', '许教练', '单车房', '19:00', 45, 20],
  [1, '核心普拉提', 'pilates', '江教练', 'A 厅', '12:15', 50, 12],
  [2, '力量训练基础', 'strength', '唐教练', '力量区', '18:00', 60, 10],
  [2, '搏击操入门', 'boxing', '韩教练', '搏击区', '19:30', 60, 16],
  [3, '燃脂动感单车', 'spinning', '许教练', '单车房', '19:00', 45, 20],
  [4, '阴瑜伽放松', 'yoga', '苏教练', '瑜伽室', '19:00', 75, 15],
  [4, '拳击小班', 'boxing', '韩教练', '搏击区', '20:00', 60, 6],
  [5, '杠铃塑形', 'strength', '唐教练', 'A 厅', '10:00', 60, 12],
  [6, '普拉提器械', 'pilates', '江教练', '普拉提室', '15:00', 50, 8],
]

// 每节课的预约人数（前 10 节是本周，后 10 节是下周）。下周的「拳击小班」约满，用来演示满员校验。
const BOOKING_COUNTS = [3, 4, 2, 2, 3, 3, 2, 3, 2, 1, 2, 2, 1, 1, 1, 2, 2, 6, 0, 0]
const FULL_INDEX = 17

// 过去几周的课表（和每周课表相同），用来生成历史签到，让会员列表的「最近到店」、会员详情的预约记录有内容。
const HISTORY_WEEKS = 3
// 历史每节课的上课人数，按周轮换减 0 或 1 人，看起来不那么整齐。
const HISTORY_COUNTS = [5, 7, 4, 4, 6, 7, 5, 4, 5, 3]

export async function seed(db: Db) {
  for (const a of site.demoAccounts) {
    await db.insert(kitUsers).values({
      email: a.email,
      name: a.name,
      role: a.admin ? 'admin' : 'member',
      passwordHash: await hashPassword(a.password),
    }).onConflictDoNothing()
  }

  const today = todayStr()
  const monday = weekStart(today)

  const memberRows = await db.insert(members).values(MEMBERS.map(([name, cardType, s, e, remaining, status], i) => ({
    name,
    phone: `139 0000 ${String(1101 + i * 37)}`,
    cardType,
    startDate: addDays(today, s),
    endDate: addDays(today, e),
    remainingTimes: remaining,
    status,
  }))).returning({ id: members.id, status: members.status, endDate: members.endDate, cardType: members.cardType, remainingTimes: members.remainingTimes })

  const historyOffsets = Array.from({ length: HISTORY_WEEKS }, (_, k) => -7 * (HISTORY_WEEKS - k))
  const courseValues = [...historyOffsets, 0, 7].flatMap(weekOffset => WEEK.map(([dow, name, type, coach, room, startTime, duration, capacity]) => ({
    name, type, coach, room, startTime, duration, capacity, date: addDays(monday, weekOffset + dow),
  })))
  // 和 courseValues 一一对应：这节课约几个人、是不是历史周。
  const plan = [
    ...historyOffsets.flatMap((_, k) => HISTORY_COUNTS.map(n => ({ count: n - ((k + n) % 2), history: true }))),
    ...BOOKING_COUNTS.map(n => ({ count: n, history: false })),
  ]
  const courseRows = await db.insert(courses).values(courseValues).returning({ id: courses.id, date: courses.date, startTime: courses.startTime })

  // 本周、下周能约课的会员：状态有效、次卡还有次数。历史周：那天在卡的有效期内就行（已过期、已冻结的会员以前也来过）。
  const canBook = (m: typeof memberRows[number], i: number, date: string, history: boolean) => {
    if (addDays(today, MEMBERS[i][2]) > date || !m.endDate || m.endDate < date) return false
    return history || (m.status === 'active' && !(m.cardType === 'times' && (m.remainingTimes ?? 0) <= 0))
  }
  const values: (typeof bookings.$inferInsert)[] = []
  let cursor = 0
  let serial = 0
  courseRows.forEach((c, ci) => {
    const { count: want, history } = plan[ci]
    const pool = memberRows.filter((m, i) => canBook(m, i, c.date, history))
    const picked = new Set<number>()
    for (let tries = 0; picked.size < want && tries < pool.length * 2; tries++) {
      const m = pool[cursor++ % pool.length]
      if (picked.has(m.id)) continue
      picked.add(m.id)
      serial++
      let status = 'booked'
      if (c.date < today) status = serial % 6 === 0 ? 'absent' : 'checked_in'
      else if (c.date === today && c.startTime < '12:00') status = 'checked_in'
      else if (ci - HISTORY_WEEKS * WEEK.length !== FULL_INDEX && serial % 9 === 0) status = 'cancelled'
      const before = addDays(c.date, -1 - (serial % 3))
      values.push({ memberId: m.id, courseId: c.id, status, bookingDate: before < today ? before : today })
    }
  })
  if (values.length) await db.insert(bookings).values(values)

  // 会员流水：期限卡一笔开卡；次卡按「开卡 → 历史签到 → 不够时充值 → 本周签到」排出来，最后剩余次数和会员表一致。
  const courseInfo = new Map(courseRows.map((c, i) => [c.id, { name: courseValues[i].name, date: c.date, startTime: c.startTime }]))
  const records: (typeof memberRecords.$inferInsert)[] = []
  memberRows.forEach((m, i) => {
    const start = addDays(today, MEMBERS[i][2])
    if (m.cardType !== 'times') {
      records.push({
        memberId: m.id, kind: 'open', amount: String(CARD_PRICES[m.cardType] ?? 0), occurredOn: start,
        note: `办理${optionLabel(cardTypeOptions, m.cardType)}，有效期至 ${m.endDate ?? '—'}`,
      })
      return
    }
    const remaining = m.remainingTimes ?? 0
    const recent = values.filter(v => v.memberId === m.id && v.status === 'checked_in')
      .map(v => courseInfo.get(v.courseId)!)
      .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))
    const total = Math.ceil((remaining + recent.length + 2) / TIMES_PACK) * TIMES_PACK
    const olderCount = total - remaining - recent.length
    // 预约里没有的更早到店，排在第一次有预约的签到之前。
    const span = Math.max(1, diffDays(start, addDays(recent[0]?.date ?? monday, -1)))
    const older = Array.from({ length: olderCount }, (_, k) => {
      const date = addDays(start, 1 + Math.floor((k * (span - 1)) / Math.max(1, olderCount)))
      const dow = (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7
      const w = WEEK.find(c => c[0] === dow) ?? WEEK[0]
      return { name: w[1], date, startTime: w[5] }
    })
    let left = TIMES_PACK
    let bought = 1
    records.push({ memberId: m.id, kind: 'open', amount: String(TIMES_PACK_PRICE), timesDelta: TIMES_PACK, timesAfter: left, note: `办理次卡 ${TIMES_PACK} 次`, occurredOn: start })
    let lastDate = start
    for (const c of [...older, ...recent]) {
      if (left === 0) {
        left += TIMES_PACK
        bought++
        records.push({ memberId: m.id, kind: 'topup', amount: String(TIMES_PACK_PRICE), timesDelta: TIMES_PACK, timesAfter: left, note: `充值 ${TIMES_PACK} 次`, occurredOn: c.date })
      }
      left--
      lastDate = c.date
      records.push({ memberId: m.id, kind: 'checkin', timesDelta: -1, timesAfter: left, note: `${c.name}（${c.date} ${c.startTime}）`, occurredOn: c.date })
    }
    for (; bought < total / TIMES_PACK; bought++) {
      left += TIMES_PACK
      records.push({ memberId: m.id, kind: 'topup', amount: String(TIMES_PACK_PRICE), timesDelta: TIMES_PACK, timesAfter: left, note: `充值 ${TIMES_PACK} 次`, occurredOn: lastDate })
    }
  })
  if (records.length) await db.insert(memberRecords).values(records)
}
