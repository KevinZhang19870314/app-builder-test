// 前台代办在线续费：选套餐后生成微信支付二维码，会员用手机扫码付款。
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ExternalLinkIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PageHeader } from '@/kit/shell/page-header'
import { cardTypeOptions, formatMoney, optionLabel, plansFor, renewalStatusOptions } from '@/features/gym/options'
import { RenewPlanForm } from '@/features/gym/renew-form'
import { wechatPay } from '@/server/integrations/wechatpay'
import { memberById, memberRenewals, planOf, renewBlockedReason, requestOrigin } from '@/server/gym/renewals'
import { staffRenewAction } from '../../../../renew/actions'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  const m = Number.isInteger(id) ? await memberById(id) : null
  if (!m) notFound()
  const [orders, origin] = await Promise.all([memberRenewals(id), requestOrigin()])
  const blocked = renewBlockedReason(m)
  const mock = wechatPay.mode() === 'mock'
  return (
    <>
      <PageHeader
        title={`在线续费：${m.name}`}
        description={`当前 ${optionLabel(cardTypeOptions, m.cardType)} · ${m.cardType === 'times' ? `剩余 ${m.remainingTimes ?? 0} 次 · ` : ''}有效期至 ${m.endDate ?? '—'}`}
        actions={<Button asChild variant="outline"><Link href={`/members/${id}`}>返回会员详情</Link></Button>}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>选择套餐</CardTitle>
              <Badge variant={mock ? 'secondary' : 'default'}>{mock ? '模拟微信支付' : '微信支付'}</Badge>
            </div>
            <CardDescription>提交后生成微信支付二维码，请会员用手机微信扫码付款，付款成功自动续期</CardDescription>
          </CardHeader>
          <CardContent>
            {blocked
              ? <p className="text-sm text-destructive">{blocked}</p>
              : <RenewPlanForm action={staffRenewAction} plans={plansFor(m.cardType)} hidden={{ memberId: String(m.id) }} />}
          </CardContent>
        </Card>
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>会员自助续费</CardTitle>
              <CardDescription>会员也可以自己打开下面的网址，输入手机号和姓名后在线续费</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full justify-between">
                <a href="/renew" target="_blank" rel="noreferrer"><span className="truncate">{origin}/renew</span><ExternalLinkIcon data-icon="inline-end" /></a>
              </Button>
            </CardContent>
          </Card>
          <Card className="pb-0">
            <CardHeader>
              <CardTitle>续费订单</CardTitle>
              <CardDescription>共 {orders.length} 笔</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">下单时间</TableHead>
                    <TableHead>套餐</TableHead>
                    <TableHead className="text-right">金额</TableHead>
                    <TableHead className="pr-6 text-right">状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.length === 0 && <TableRow><TableCell colSpan={4} className="h-20 text-center text-muted-foreground">还没有在线续费订单</TableCell></TableRow>}
                  {orders.map(o => (
                    <TableRow key={o.id}>
                      <TableCell className="pl-6 tabular-nums">{o.createdAt.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</TableCell>
                      <TableCell>{o.status === 'pending' ? <Link href={`/renew/pay/${o.orderNo}?from=staff`} className="hover:underline">{planOf(o.plan)?.label ?? o.plan}</Link> : (planOf(o.plan)?.label ?? o.plan)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatMoney(o.amount)}</TableCell>
                      <TableCell className="pr-6 text-right"><Badge variant={o.status === 'paid' ? 'default' : 'secondary'}>{optionLabel(renewalStatusOptions, o.status)}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
