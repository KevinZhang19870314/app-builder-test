// 积木：收银台卡片（订单摘要 + 支付按钮）。payAction 是一个 Server Action，
// 里面调用 src/server/integrations/payment.ts：配了支付凭证走真实支付，没配走模拟支付。
import { CreditCardIcon, ShieldCheckIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

export function CheckoutCard({ title, lines, total, currency = '¥', mode, payAction, hidden = {} }: {
  title: string
  lines: { label: string, amount: string }[]
  total: string
  currency?: string
  mode: 'real' | 'mock'
  payAction: (form: FormData) => Promise<void>
  hidden?: Record<string, string>
}) {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{title}</CardTitle>
          <Badge variant={mode === 'real' ? 'default' : 'secondary'}>{mode === 'real' ? '真实支付' : '模拟支付'}</Badge>
        </div>
        <CardDescription>{mode === 'real' ? '将跳转到支付服务商完成付款' : '还没配置支付凭证，点击后直接模拟支付成功'}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {lines.map(l => (
          <div key={l.label} className="flex justify-between text-sm">
            <span className="text-muted-foreground">{l.label}</span>
            <span className="tabular-nums">{currency} {l.amount}</span>
          </div>
        ))}
        <Separator />
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-medium">合计</span>
          <span className="text-2xl font-semibold tabular-nums">{currency} {total}</span>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-3 border-t">
        <form action={payAction} className="w-full">
          {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          <Button type="submit" size="lg" className="w-full"><CreditCardIcon data-icon="inline-start" />立即支付</Button>
        </form>
        <p className="flex items-center gap-1 text-xs text-muted-foreground"><ShieldCheckIcon className="size-3.5" />支付信息由服务商处理，本站不保存卡号</p>
      </CardFooter>
    </Card>
  )
}
