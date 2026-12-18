'use client'
// 续费套餐选择 + 「微信支付」按钮。会员自助页和前台代办页共用；下单由页面传进来的 Server Action 完成。
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field'
import type { RenewPlan } from './options'

export type RenewState = { error?: string }

export function RenewPlanForm({ action, plans, hidden, defaultPlan }: {
  action: (state: RenewState, form: FormData) => Promise<RenewState>
  plans: RenewPlan[]
  hidden: Record<string, string>
  defaultPlan?: string
}) {
  const [state, formAction, pending] = useActionState(action, {})
  const fallback = defaultPlan && plans.some(p => p.id === defaultPlan) ? defaultPlan : plans[0]?.id
  return (
    <form action={formAction} className="flex flex-col gap-4">
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <div className="flex flex-col gap-2" role="radiogroup" aria-label="续费套餐">
        {plans.map(p => (
          <label key={p.id} className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-4 transition-colors hover:bg-muted/50 has-checked:border-primary has-checked:bg-primary/10">
            <input type="radio" name="plan" value={p.id} defaultChecked={p.id === fallback} className="size-4 accent-primary" />
            <span className="flex flex-1 flex-col">
              <span className="font-medium">{p.label}</span>
              <span className="text-xs text-muted-foreground">{p.hint}</span>
            </span>
            <span className="text-lg font-semibold tabular-nums">¥{p.price.toLocaleString('zh-CN')}</span>
          </label>
        ))}
      </div>
      {state.error && <FieldError>{state.error}</FieldError>}
      <Button type="submit" size="lg" disabled={pending}>{pending ? '正在创建订单…' : '微信支付'}</Button>
    </form>
  )
}
