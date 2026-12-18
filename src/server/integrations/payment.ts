// 在线支付集成（可改）。配了 STRIPE_SECRET_KEY 走 Stripe Checkout，没配走模拟支付。
// 换成其它支付渠道（支付宝、微信支付、EVO 等）：照这个结构再写一个 real 实现，env 里声明它需要的变量。
import 'server-only'
import { randomUUID } from 'node:crypto'
import { env } from '@/kit/env'
import { defineIntegration } from '@/kit/integration'

export type CheckoutInput = {
  orderNo: string
  title: string
  /** 金额，单位元，最多两位小数 */
  amount: string
  currency: 'cny' | 'usd' | 'hkd'
  successUrl: string
  cancelUrl: string
}
export type Payment = { createCheckout(input: CheckoutInput): Promise<{ url: string, sessionId: string }> }

function stripe(secretKey: string): Payment {
  return {
    async createCheckout(i) {
      const body = new URLSearchParams({
        'mode': 'payment',
        'success_url': `${i.successUrl}${i.successUrl.includes('?') ? '&' : '?'}session_id={CHECKOUT_SESSION_ID}`,
        'cancel_url': i.cancelUrl,
        'client_reference_id': i.orderNo,
        'line_items[0][quantity]': '1',
        'line_items[0][price_data][currency]': i.currency,
        'line_items[0][price_data][unit_amount]': String(Math.round(Number(i.amount) * 100)),
        'line_items[0][price_data][product_data][name]': i.title,
      })
      const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      })
      const data = await res.json() as { id?: string, url?: string, error?: { message?: string } }
      if (!res.ok || !data.url || !data.id) throw new Error(`创建支付失败：${data.error?.message ?? res.status}`)
      return { url: data.url, sessionId: data.id }
    },
  }
}

const mockPayment: Payment = {
  async createCheckout(i) {
    const sessionId = `mock_${randomUUID()}`
    const url = new URL(i.successUrl)
    url.searchParams.set('session_id', sessionId)
    url.searchParams.set('mock', '1')
    return { url: url.toString(), sessionId }
  },
}

export const payment = defineIntegration<Payment>({
  id: 'payment',
  label: '在线支付（Stripe）',
  env: ['STRIPE_SECRET_KEY'],
  real: () => stripe(env('STRIPE_SECRET_KEY')!),
  mock: () => mockPayment,
})
