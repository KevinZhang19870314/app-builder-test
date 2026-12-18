// 会员流水：开卡、续卡、充值（消费金额），签到扣次、手动调整（次数变化）。
// 签到扣次在 bookings.ts 的签到事务里写入；这里负责建卡 / 改资料时的记录和详情页查询。
import 'server-only'
import { asc, desc, eq } from 'drizzle-orm'
import { db } from '@/kit/db'
import { todayStr } from '@/features/gym/dates'
import { CARD_PRICES, cardTypeOptions, optionLabel, timesPrice } from '@/features/gym/options'
import { memberRecords, members } from '@/server/db/schema'

type Member = typeof members.$inferSelect
export type MemberRecord = typeof memberRecords.$inferSelect

export async function memberRecordsOf(memberId: number): Promise<MemberRecord[]> {
  return (await db()).select().from(memberRecords)
    .where(eq(memberRecords.memberId, memberId))
    .orderBy(desc(memberRecords.occurredOn), desc(memberRecords.id))
}

/** 次卡剩余次数走势（按时间正序，每条流水后的剩余次数）。 */
export async function timesHistoryOf(memberId: number) {
  const rows = await (await db()).select({ on: memberRecords.occurredOn, after: memberRecords.timesAfter }).from(memberRecords)
    .where(eq(memberRecords.memberId, memberId))
    .orderBy(asc(memberRecords.occurredOn), asc(memberRecords.id))
  return rows.filter(r => r.after !== null) as { on: string, after: number }[]
}

/** 新建会员后记一笔开卡。 */
export async function logOpenCard(m: Member) {
  const label = optionLabel(cardTypeOptions, m.cardType)
  const times = m.cardType === 'times' ? (m.remainingTimes ?? 0) : null
  await (await db()).insert(memberRecords).values({
    memberId: m.id,
    kind: 'open',
    amount: String(times === null ? (CARD_PRICES[m.cardType] ?? 0) : timesPrice(times)),
    timesDelta: times,
    timesAfter: times,
    note: times === null ? `办理${label}，有效期至 ${m.endDate ?? '—'}` : `办理次卡 ${times} 次`,
    occurredOn: m.startDate ?? todayStr(),
  })
}

/** 编辑会员资料后：到期日延后记续卡，次卡次数变化记调整。 */
export async function logMemberChange(before: Member, after: Member) {
  const today = todayStr()
  const rows: (typeof memberRecords.$inferInsert)[] = []
  if (after.cardType !== 'times' && after.endDate && (!before.endDate || after.endDate > before.endDate)) {
    rows.push({
      memberId: after.id,
      kind: 'renew',
      amount: String(CARD_PRICES[after.cardType] ?? 0),
      note: `续${optionLabel(cardTypeOptions, after.cardType)}，有效期至 ${after.endDate}`,
      occurredOn: today,
    })
  }
  if (after.cardType === 'times') {
    const prev = before.cardType === 'times' ? (before.remainingTimes ?? 0) : 0
    const next = after.remainingTimes ?? 0
    // 次数增加按充值记（按次卡单价折算金额），减少按前台调整记。
    if (next > prev) {
      rows.push({
        memberId: after.id,
        kind: 'topup',
        amount: String(timesPrice(next - prev)),
        timesDelta: next - prev,
        timesAfter: next,
        note: before.cardType === 'times' ? `充值 ${next - prev} 次` : `改为次卡，充值 ${next} 次`,
        occurredOn: today,
      })
    }
    else if (next < prev) {
      rows.push({ memberId: after.id, kind: 'adjust', timesDelta: next - prev, timesAfter: next, note: '前台调整剩余次数', occurredOn: today })
    }
  }
  if (rows.length) await (await db()).insert(memberRecords).values(rows)
}
