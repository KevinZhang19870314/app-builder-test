// 收银台：配了 STRIPE_SECRET_KEY 跳转真实支付，没配就模拟支付成功。
import { randomUUID } from 'node:crypto'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { CheckoutCard } from '@/blocks/app/checkout-card'
import { requireUser } from '@/kit/auth'
import { PageHeader } from '@/kit/shell/page-header'
import { payment } from '@/server/integrations'

const ORDER = {
  title: '云桥 CRM 专业版 · 年付',
  lines: [
    { label: '专业版（10 个席位）', amount: '2,990.00' },
    { label: '数据迁移服务', amount: '500.00' },
    { label: '年付优惠', amount: '-300.00' },
  ],
  total: '3190.00',
}

async function payAction() {
  'use server'
  await requireUser()
  const h = await headers()
  const origin = `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('x-forwarded-host') ?? h.get('host')}`
  const { url } = await payment().createCheckout({
    orderNo: `ORD${Date.now()}${randomUUID().slice(0, 4)}`,
    title: ORDER.title,
    amount: ORDER.total,
    currency: 'cny',
    successUrl: `${origin}/checkout/success`,
    cancelUrl: `${origin}/checkout`,
  })
  redirect(url)
}

export default function CheckoutPage() {
  return (
    <>
      <PageHeader title="收银台" description="演示下单与在线支付流程。" />
      <div className="flex justify-center">
        <CheckoutCard
          title={ORDER.title}
          lines={ORDER.lines}
          total={Number(ORDER.total).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
          mode={payment.mode()}
          payAction={payAction}
        />
      </div>
    </>
  )
}
