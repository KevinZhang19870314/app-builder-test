'use server'
// 在线续费：会员自助查卡、下单，前台代办下单，模拟付款。真正的业务规则在 src/server/gym/renewals.ts。
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/kit/auth'
import { cardTypeOptions, memberStatusOptions, optionLabel, plansFor } from '@/features/gym/options'
import type { LookupState } from '@/features/gym/renew-lookup'
import type { RenewState } from '@/features/gym/renew-form'
import { wechatPay } from '@/server/integrations/wechatpay'
import { completeRenewal, createRenewalOrder, findMemberForRenew, maskPhone, renewBlockedReason } from '@/server/gym/renewals'

const field = (form: FormData, k: string) => String(form.get(k) ?? '').trim()

export async function lookupAction(_state: LookupState, form: FormData): Promise<LookupState> {
  const phone = field(form, 'phone')
  const name = field(form, 'name')
  const m = await findMemberForRenew(phone, name)
  if (!m) return { phone, name, error: '没有找到会员卡，请核对手机号和姓名，或到前台办理' }
  const blocked = renewBlockedReason(m)
  if (blocked) return { phone, name, error: blocked }
  return {
    phone,
    name,
    card: {
      name: m.name,
      phone: maskPhone(m.phone),
      cardLabel: optionLabel(cardTypeOptions, m.cardType),
      endDate: m.endDate ?? '—',
      remaining: m.cardType === 'times' ? `${m.remainingTimes ?? 0} 次` : '不限',
      statusLabel: optionLabel(memberStatusOptions, m.status),
    },
    plans: plansFor(m.cardType),
  }
}

/** 会员自助下单：再核对一次手机号和姓名。 */
export async function selfRenewAction(_state: RenewState, form: FormData): Promise<RenewState> {
  const m = await findMemberForRenew(field(form, 'phone'), field(form, 'name'))
  if (!m) return { error: '会员信息已变化，请刷新页面重新查询' }
  const r = await createRenewalOrder(m.id, field(form, 'plan'))
  if (!r.ok) return { error: r.error }
  redirect(`/renew/pay/${r.orderNo}`)
}

/** 前台代办：给指定会员下单，让会员扫码付款。 */
export async function staffRenewAction(_state: RenewState, form: FormData): Promise<RenewState> {
  await requireUser()
  const r = await createRenewalOrder(Number(form.get('memberId')), field(form, 'plan'))
  if (!r.ok) return { error: r.error }
  redirect(`/renew/pay/${r.orderNo}?from=staff`)
}

/** 模拟付款（只在没配微信支付时可用）。 */
export async function mockPayAction(form: FormData): Promise<void> {
  const orderNo = field(form, 'orderNo')
  const back = field(form, 'back')
  if (wechatPay.mode() !== 'mock') throw new Error('已接入真实微信支付，不能模拟付款')
  await completeRenewal(orderNo, `MOCK${Date.now()}`)
  revalidatePath('/members', 'layout')
  revalidatePath('/dashboard')
  redirect(/^\/renew\/(pay|mock)\/[A-Z0-9]+(\?from=staff)?$/.test(back) ? back : `/renew/mock/${orderNo}`)
}
