// 健身房业务的选项与标签（前后端共用，不能写服务端专用代码）。
export type Option = { value: string, label: string }

export const cardTypeOptions: Option[] = [
  { value: 'monthly', label: '月卡' },
  { value: 'quarterly', label: '季卡' },
  { value: 'yearly', label: '年卡' },
  { value: 'times', label: '次卡' },
]

export const memberStatusOptions: Option[] = [
  { value: 'active', label: '有效' },
  { value: 'expired', label: '已过期' },
  { value: 'frozen', label: '冻结' },
]

export const courseTypeOptions: Option[] = [
  { value: 'yoga', label: '瑜伽' },
  { value: 'spinning', label: '动感单车' },
  { value: 'boxing', label: '搏击' },
  { value: 'pilates', label: '普拉提' },
  { value: 'strength', label: '力量训练' },
]

export const bookingStatusOptions: Option[] = [
  { value: 'booked', label: '已预约' },
  { value: 'checked_in', label: '已签到' },
  { value: 'cancelled', label: '已取消' },
  { value: 'absent', label: '缺席' },
]

export function optionLabel(options: Option[], value: unknown): string {
  return options.find(o => o.value === value)?.label ?? (value ? String(value) : '—')
}

/** 占用名额的预约状态（取消的不占名额）。 */
export const SEAT_STATUSES = ['booked', 'checked_in', 'absent'] as const

export const recordKindOptions: Option[] = [
  { value: 'open', label: '开卡' },
  { value: 'renew', label: '续卡' },
  { value: 'topup', label: '充值次数' },
  { value: 'checkin', label: '签到扣次' },
  { value: 'adjust', label: '调整次数' },
]

/** 演示用标价（元）：期限卡按张，次卡按 10 次一包。 */
export const CARD_PRICES: Record<string, number> = { monthly: 399, quarterly: 1080, yearly: 3280 }
export const TIMES_PACK = 10
export const TIMES_PACK_PRICE = 1280

/** 次卡按次数折算金额（不足一包按单价算）。 */
export function timesPrice(times: number): number {
  return Math.round(times * TIMES_PACK_PRICE / TIMES_PACK)
}

export function formatMoney(v: string | number | null | undefined): string {
  if (v === null || v === undefined || v === '') return '—'
  return new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(Number(v))
}

/** 在线续费套餐：期限卡续期（天数），次卡充值次数。 */
export type RenewPlan = { id: string, label: string, cardType: string, days?: number, times?: number, price: number, hint: string }
export const RENEW_PLANS: RenewPlan[] = [
  { id: 'monthly', label: '月卡续费', cardType: 'monthly', days: 30, price: CARD_PRICES.monthly, hint: '有效期延长 30 天' },
  { id: 'quarterly', label: '季卡续费', cardType: 'quarterly', days: 90, price: CARD_PRICES.quarterly, hint: '有效期延长 90 天，约 ¥360/月' },
  { id: 'yearly', label: '年卡续费', cardType: 'yearly', days: 365, price: CARD_PRICES.yearly, hint: '有效期延长 365 天，约 ¥273/月' },
  { id: 'times10', label: '次卡充值 10 次', cardType: 'times', times: 10, price: TIMES_PACK_PRICE, hint: '¥128/次' },
  { id: 'times20', label: '次卡充值 20 次', cardType: 'times', times: 20, price: TIMES_PACK_PRICE * 2 - 160, hint: '¥120/次，比 10 次装省 ¥160' },
]

/** 会员能选的套餐：期限卡选月 / 季 / 年（可换卡种），次卡选充值次数。 */
export function plansFor(cardType: string): RenewPlan[] {
  return RENEW_PLANS.filter(p => (cardType === 'times') === (p.cardType === 'times'))
}

export const renewalStatusOptions: Option[] = [
  { value: 'pending', label: '待支付' },
  { value: 'paid', label: '已支付' },
  { value: 'closed', label: '已关闭' },
]
