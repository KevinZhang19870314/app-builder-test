// 在线续费：建单（调微信支付下单）、同步支付状态、支付成功后给会员续期或充值次数。
// 完成续费的入口有三个：微信回调、支付页轮询查单、模拟付款页；都走 completeRenewal，按订单状态只生效一次。
import 'server-only'
import { randomBytes } from 'node:crypto'
import { and, desc, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { db } from '@/kit/db'
import { env } from '@/kit/env'
import { addDays, todayStr } from '@/features/gym/dates'
import { cardTypeOptions, optionLabel, plansFor, RENEW_PLANS, type RenewPlan } from '@/features/gym/options'
import { memberRecords, members, renewalOrders } from '@/server/db/schema'
import { wechatPay } from '@/server/integrations/wechatpay'

type Member = typeof members.$inferSelect
export type RenewalOrder = typeof renewalOrders.$inferSelect

const ORDER_TTL_MS = 30 * 60_000
/** 次卡充值后，有效期至少顺延到今天起 180 天。 */
const TIMES_VALID_DAYS = 180

export function planOf(id: string): RenewPlan | undefined {
  return RENEW_PLANS.find(p => p.id === id)
}

/** 当前请求的站点地址（经隧道、反向代理访问时取转发头）。 */
export async function requestOrigin(): Promise<string> {
  const h = await headers()
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? '127.0.0.1:5173'
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('127.0.0.1') || host.startsWith('localhost') ? 'http' : 'https')
  return `${proto.split(',')[0].trim()}://${host}`
}

const digits = (s: string | null | undefined) => (s ?? '').replace(/\D/g, '')

/** 会员自助续费：手机号 + 姓名都对上才算找到。 */
export async function findMemberForRenew(phone: string, name: string): Promise<Member | null> {
  const p = digits(phone)
  if (p.length < 7 || !name.trim()) return null
  const rows = await (await db()).select().from(members).where(eq(members.name, name.trim()))
  return rows.find(m => digits(m.phone) === p) ?? null
}

export async function memberById(id: number): Promise<Member | null> {
  const [m] = await (await db()).select().from(members).where(eq(members.id, id))
  return m ?? null
}

/** 能不能在线续费；不能时返回原因。 */
export function renewBlockedReason(m: Member): string | null {
  if (m.status === 'frozen') return `${m.name} 的会员卡已冻结，请到前台解冻后再续费`
  return null
}

function newOrderNo(): string {
  const t = new Date(Date.now() + 8 * 3600_000).toISOString().replace(/\D/g, '').slice(0, 14)
  return `RN${t}${randomBytes(4).toString('hex').toUpperCase()}`
}

export async function createRenewalOrder(memberId: number, planId: string): Promise<{ ok: true, orderNo: string } | { ok: false, error: string }> {
  const m = await memberById(memberId)
  if (!m) return { ok: false, error: '会员不存在' }
  const blocked = renewBlockedReason(m)
  if (blocked) return { ok: false, error: blocked }
  const plan = plansFor(m.cardType).find(p => p.id === planId)
  if (!plan) return { ok: false, error: '请选择续费套餐' }

  const d = await db()
  const orderNo = newOrderNo()
  const expiresAt = new Date(Date.now() + ORDER_TTL_MS)
  await d.insert(renewalOrders).values({ orderNo, memberId, plan: plan.id, amount: String(plan.price), channel: 'wechat', status: 'pending', expiresAt })
  const origin = await requestOrigin()
  try {
    const { codeUrl } = await wechatPay().createNativeOrder({
      orderNo,
      description: `燃力健身-${plan.label}`,
      totalFen: Math.round(plan.price * 100),
      expiresAt,
      notifyUrl: env('WECHAT_PAY_NOTIFY_URL') ?? `${origin}/api/wechatpay/notify`,
      mockPayUrl: `${origin}/renew/mock/${orderNo}`,
    })
    await d.update(renewalOrders).set({ codeUrl }).where(eq(renewalOrders.orderNo, orderNo))
    return { ok: true, orderNo }
  }
  catch (e) {
    await d.update(renewalOrders).set({ status: 'closed' }).where(eq(renewalOrders.orderNo, orderNo))
    return { ok: false, error: e instanceof Error ? e.message : '微信支付下单失败，请稍后再试' }
  }
}

/** 支付成功：给会员续期 / 充值、记一笔消费流水、订单标记已支付。重复调用只生效一次。 */
export async function completeRenewal(orderNo: string, transactionId: string, paidFen?: number): Promise<void> {
  await (await db()).transaction(async tx => {
    const [o] = await tx.select().from(renewalOrders).where(eq(renewalOrders.orderNo, orderNo)).for('update')
    if (!o || o.status === 'paid') return
    if (paidFen !== undefined && paidFen !== Math.round(Number(o.amount) * 100)) {
      throw new Error(`订单 ${orderNo} 实付金额与订单金额不一致`)
    }
    const plan = planOf(o.plan)
    const [m] = await tx.select().from(members).where(eq(members.id, o.memberId)).for('update')
    if (!plan || !m) return

    const today = todayStr()
    const base = m.endDate && m.endDate >= today ? m.endDate : today
    let record: typeof memberRecords.$inferInsert
    if (plan.times) {
      const left = (m.remainingTimes ?? 0) + plan.times
      const minEnd = addDays(today, TIMES_VALID_DAYS)
      const endDate = m.endDate && m.endDate > minEnd ? m.endDate : minEnd
      await tx.update(members).set({ remainingTimes: left, endDate, status: m.status === 'frozen' ? 'frozen' : 'active', updatedAt: new Date() }).where(eq(members.id, m.id))
      record = { memberId: m.id, kind: 'topup', amount: o.amount, timesDelta: plan.times, timesAfter: left, note: `微信支付充值 ${plan.times} 次 · ${orderNo}`, occurredOn: today }
    }
    else {
      const endDate = addDays(base, plan.days ?? 0)
      await tx.update(members).set({ cardType: plan.cardType, endDate, status: m.status === 'frozen' ? 'frozen' : 'active', updatedAt: new Date() }).where(eq(members.id, m.id))
      record = { memberId: m.id, kind: 'renew', amount: o.amount, note: `微信支付续${optionLabel(cardTypeOptions, plan.cardType)}，有效期至 ${endDate} · ${orderNo}`, occurredOn: today }
    }
    await tx.insert(memberRecords).values(record)
    await tx.update(renewalOrders).set({ status: 'paid', transactionId, paidAt: new Date() }).where(and(eq(renewalOrders.orderNo, orderNo), eq(renewalOrders.status, 'pending')))
  })
}

/** 同步订单状态：真实模式向微信查单；过期未付的关单。返回最新订单。 */
export async function syncRenewal(orderNo: string): Promise<RenewalOrder | null> {
  const d = await db()
  const [o] = await d.select().from(renewalOrders).where(eq(renewalOrders.orderNo, orderNo))
  if (!o || o.status !== 'pending') return o ?? null
  if (wechatPay.mode() === 'real') {
    const q = await wechatPay().queryOrder(orderNo)
    if (q.state === 'SUCCESS' && q.transactionId) await completeRenewal(orderNo, q.transactionId, q.totalFen)
    else if (q.state === 'CLOSED' || q.state === 'REVOKED' || q.state === 'PAYERROR') {
      await d.update(renewalOrders).set({ status: 'closed' }).where(and(eq(renewalOrders.orderNo, orderNo), eq(renewalOrders.status, 'pending')))
    }
  }
  const [now] = await d.select().from(renewalOrders).where(eq(renewalOrders.orderNo, orderNo))
  if (now.status === 'pending' && now.expiresAt.getTime() < Date.now()) {
    if (wechatPay.mode() === 'real') await wechatPay().closeOrder(orderNo).catch(() => {})
    await d.update(renewalOrders).set({ status: 'closed' }).where(and(eq(renewalOrders.orderNo, orderNo), eq(renewalOrders.status, 'pending')))
    return { ...now, status: 'closed' }
  }
  return now
}

/** 支付页要展示的订单和会员信息。 */
export async function renewalView(orderNo: string) {
  const o = await syncRenewal(orderNo)
  if (!o) return null
  const m = await memberById(o.memberId)
  if (!m) return null
  return { order: o, member: m, plan: planOf(o.plan) }
}

export async function memberRenewals(memberId: number): Promise<RenewalOrder[]> {
  return (await db()).select().from(renewalOrders).where(eq(renewalOrders.memberId, memberId)).orderBy(desc(renewalOrders.id))
}

/** 手机号脱敏：139 0000 1101 → 139****1101 */
export function maskPhone(phone: string | null): string {
  const p = digits(phone)
  return p.length >= 7 ? `${p.slice(0, 3)}****${p.slice(-4)}` : '—'
}
