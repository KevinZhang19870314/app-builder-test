// 模拟微信付款页：模拟模式下支付二维码指向这里，手机扫码后点「确认支付」即完成付款。
// 接入真实微信支付后二维码是微信的 code_url，这个页面就用不到了。
import { notFound } from 'next/navigation'
import { CircleCheckIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { site } from '@/data/site'
import { formatMoney } from '@/features/gym/options'
import { RenewShell } from '@/features/gym/renew-shell'
import { wechatPay } from '@/server/integrations/wechatpay'
import { renewalView } from '@/server/gym/renewals'
import { mockPayAction } from '../../actions'

export const metadata = { title: '模拟微信支付' }

export default async function Page({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params
  const v = await renewalView(orderNo)
  if (!v || wechatPay.mode() !== 'mock') notFound()
  const { order, plan } = v
  const paid = order.status === 'paid'
  return (
    <RenewShell footer="这是演示用的模拟付款页，不会真实扣款">
      <Card>
        <CardHeader className="items-center text-center">
          <Badge variant="secondary" className="mx-auto">模拟微信支付</Badge>
          <CardDescription className="mt-2">{site.brand.name} · {plan?.label ?? order.plan}</CardDescription>
          <CardTitle className="text-4xl font-semibold tabular-nums">{formatMoney(order.amount)}</CardTitle>
        </CardHeader>
        <CardContent className="text-center text-sm text-muted-foreground">
          {paid
            ? <p className="flex items-center justify-center gap-1 text-foreground"><CircleCheckIcon className="size-4 text-primary" />支付成功，可以关闭此页面</p>
            : order.status === 'closed' ? <p>订单已关闭，请重新发起续费</p> : <p>订单号 {order.orderNo}</p>}
        </CardContent>
        {order.status === 'pending' && (
          <CardFooter className="border-t">
            <form action={mockPayAction} className="w-full">
              <input type="hidden" name="orderNo" value={order.orderNo} />
              <input type="hidden" name="back" value={`/renew/mock/${order.orderNo}`} />
              <Button type="submit" size="lg" className="w-full">确认支付</Button>
            </form>
          </CardFooter>
        )}
      </Card>
    </RenewShell>
  )
}
