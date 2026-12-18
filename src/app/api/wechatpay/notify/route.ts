// 微信支付结果通知。用 APIv3 密钥解密出订单号后，再向微信查单确认（不直接信任通知内容），然后完成续费。
import { NextResponse } from 'next/server'
import { wechatPay } from '@/server/integrations/wechatpay'
import { syncRenewal } from '@/server/gym/renewals'

export async function POST(req: Request) {
  const parsed = wechatPay().parseNotify(await req.text())
  if (!parsed) return NextResponse.json({ code: 'FAIL', message: '通知解密失败' }, { status: 401 })
  try {
    await syncRenewal(parsed.orderNo)
    return new NextResponse(null, { status: 204 })
  }
  catch (e) {
    return NextResponse.json({ code: 'FAIL', message: e instanceof Error ? e.message : '处理失败' }, { status: 500 })
  }
}
