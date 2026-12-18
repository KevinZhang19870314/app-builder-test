// 会员自助续费入口（不用登录）：手机号 + 姓名查卡 → 选套餐 → 微信扫码支付。
import { connection } from 'next/server'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RenewLookup } from '@/features/gym/renew-lookup'
import { RenewShell } from '@/features/gym/renew-shell'
import { wechatPay } from '@/server/integrations/wechatpay'
import { lookupAction, selfRenewAction } from './actions'

export const metadata = { title: '会员在线续费' }

export default async function Page() {
  await connection() // 每次请求时判断是否已配微信支付，不在构建时固定
  const mock = wechatPay.mode() === 'mock'
  return (
    <RenewShell footer="续费成功后有效期或次数立即生效，到店直接约课">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>会员在线续费</CardTitle>
            <Badge variant={mock ? 'secondary' : 'default'}>{mock ? '模拟微信支付' : '微信支付'}</Badge>
          </div>
          <CardDescription>输入办卡时留的手机号和姓名，查到会员卡后选择续费套餐</CardDescription>
        </CardHeader>
        <CardContent>
          <RenewLookup lookup={lookupAction} createOrder={selfRenewAction} />
        </CardContent>
      </Card>
    </RenewShell>
  )
}
