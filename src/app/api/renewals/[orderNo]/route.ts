// 续费订单状态（支付页轮询用）：真实模式会顺带向微信查单，确认支付后完成续费。
import { NextResponse } from 'next/server'
import { syncRenewal } from '@/server/gym/renewals'

export async function GET(_req: Request, { params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params
  if (!/^RN[0-9A-Z]{8,30}$/.test(orderNo)) return NextResponse.json({ error: 'not found' }, { status: 404 })
  const o = await syncRenewal(orderNo)
  if (!o) return NextResponse.json({ error: 'not found' }, { status: 404 })
  return NextResponse.json({ status: o.status }, { headers: { 'Cache-Control': 'no-store' } })
}
