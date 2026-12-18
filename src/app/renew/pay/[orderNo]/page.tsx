// 续费支付页：显示微信支付二维码并轮询订单状态；支付成功后显示续费结果。
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CircleCheckIcon, CircleXIcon, ScanLineIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { formatMoney } from '@/features/gym/options'
import { QrCode } from '@/features/gym/qr-code'
import { RenewShell } from '@/features/gym/renew-shell'
import { RenewStatusPoller } from '@/features/gym/renew-status'
import { wechatPay } from '@/server/integrations/wechatpay'
import { maskPhone, renewalView } from '@/server/gym/renewals'
import { mockPayAction } from '../../actions'

export const metadata = { title: '微信支付' }

export default async function Page({ params, searchParams }: { params: Promise<{ orderNo: string }>, searchParams: Promise<{ from?: string }> }) {
  const { orderNo } = await params
  const { from } = await searchParams
  const v = await renewalView(orderNo)
  if (!v) notFound()
  const { order, member, plan } = v
  const mock = wechatPay.mode() === 'mock'
  const staff = from === 'staff'
  const backHref = staff ? `/members/${member.id}` : '/renew'
  const backLabel = staff ? '返回会员详情' : '返回续费首页'

  const summary = (
    <div className="flex flex-col gap-2 text-sm">
      <div className="flex justify-between"><span className="text-muted-foreground">会员</span><span>{member.name} · {maskPhone(member.phone)}</span></div>
      <div className="flex justify-between"><span className="text-muted-foreground">套餐</span><span>{plan?.label ?? order.plan}</span></div>
      <div className="flex justify-between"><span className="text-muted-foreground">订单号</span><span className="tabular-nums">{order.orderNo}</span></div>
      <Separator className="my-1" />
      <div className="flex items-baseline justify-between"><span className="font-medium">应付金额</span><span className="text-2xl font-semibold tabular-nums">{formatMoney(order.amount)}</span></div>
    </div>
  )

  if (order.status === 'paid') {
    return (
      <RenewShell>
        <Card>
          <CardHeader className="items-center text-center">
            <CircleCheckIcon className="mx-auto size-12 text-primary" />
            <CardTitle className="text-xl">续费成功</CardTitle>
            <CardDescription>
              {member.cardType === 'times'
                ? `剩余 ${member.remainingTimes ?? 0} 次，有效期至 ${member.endDate ?? '—'}`
                : `会员卡有效期已延长至 ${member.endDate ?? '—'}`}
            </CardDescription>
          </CardHeader>
          <CardContent>{summary}</CardContent>
          <CardFooter className="border-t">
            <Button asChild variant="outline" className="w-full"><Link href={backHref}>{backLabel}</Link></Button>
          </CardFooter>
        </Card>
      </RenewShell>
    )
  }

  if (order.status === 'closed') {
    return (
      <RenewShell>
        <Card>
          <CardHeader className="items-center text-center">
            <CircleXIcon className="mx-auto size-12 text-muted-foreground" />
            <CardTitle className="text-xl">订单已关闭</CardTitle>
            <CardDescription>订单超过 30 分钟未支付或下单失败，没有扣款，请重新发起续费</CardDescription>
          </CardHeader>
          <CardContent>{summary}</CardContent>
          <CardFooter className="border-t">
            <Button asChild className="w-full"><Link href={staff ? `/members/${member.id}/renew` : '/renew'}>重新续费</Link></Button>
          </CardFooter>
        </Card>
      </RenewShell>
    )
  }

  const back = `/renew/pay/${order.orderNo}${staff ? '?from=staff' : ''}`
  return (
    <RenewShell footer={`请在 ${order.expiresAt.toLocaleTimeString('zh-CN', { timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit' })} 前完成支付，过期订单自动关闭`}>
      <RenewStatusPoller orderNo={order.orderNo} />
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>微信扫码支付</CardTitle>
            <Badge variant={mock ? 'secondary' : 'default'}>{mock ? '模拟支付' : '微信支付'}</Badge>
          </div>
          <CardDescription>{mock ? '现在是模拟微信支付：用手机扫码会打开模拟付款页，也可以直接点下面的按钮' : '打开微信「扫一扫」，扫描下方二维码完成付款'}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col items-center gap-3">
            {order.codeUrl && <QrCode value={order.codeUrl} className="size-56 p-2" />}
            <p className="flex items-center gap-1 text-sm text-muted-foreground"><ScanLineIcon className="size-4" />支付完成后页面会自动刷新</p>
          </div>
          {summary}
        </CardContent>
        <CardFooter className="flex flex-col gap-2 border-t">
          {mock && (
            <form action={mockPayAction} className="w-full">
              <input type="hidden" name="orderNo" value={order.orderNo} />
              <input type="hidden" name="back" value={back} />
              <Button type="submit" className="w-full">模拟支付成功</Button>
            </form>
          )}
          <Button asChild variant="ghost" className="w-full"><Link href={backHref}>{backLabel}</Link></Button>
        </CardFooter>
      </Card>
    </RenewShell>
  )
}
