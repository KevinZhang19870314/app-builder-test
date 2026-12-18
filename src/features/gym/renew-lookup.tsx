'use client'
// 会员自助续费第一步：填手机号和姓名找到会员卡，再选套餐。
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { RenewPlan } from './options'
import { RenewPlanForm, type RenewState } from './renew-form'

export type LookupState = {
  error?: string
  phone?: string
  name?: string
  card?: { name: string, phone: string, cardLabel: string, endDate: string, remaining: string, statusLabel: string }
  plans?: RenewPlan[]
}

export function RenewLookup({ lookup, createOrder }: {
  lookup: (state: LookupState, form: FormData) => Promise<LookupState>
  createOrder: (state: RenewState, form: FormData) => Promise<RenewState>
}) {
  const [state, formAction, pending] = useActionState(lookup, {})
  if (state.card && state.plans) {
    const c = state.card
    return (
      <div className="flex flex-col gap-6">
        <div className="rounded-lg border border-border bg-muted/40 p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-semibold">{c.name}</span>
            <span className="text-sm text-muted-foreground tabular-nums">{c.phone}</span>
          </div>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
            <div><dt className="text-xs text-muted-foreground">卡类型</dt><dd>{c.cardLabel}</dd></div>
            <div><dt className="text-xs text-muted-foreground">到期日期</dt><dd className="tabular-nums">{c.endDate}</dd></div>
            <div><dt className="text-xs text-muted-foreground">剩余次数</dt><dd className="tabular-nums">{c.remaining}</dd></div>
          </dl>
        </div>
        <RenewPlanForm action={createOrder} plans={state.plans} hidden={{ phone: state.phone ?? '', name: state.name ?? '' }} />
      </div>
    )
  }
  return (
    <form action={formAction}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="phone">手机号</FieldLabel>
          <Input id="phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="办卡时留的手机号" defaultValue={state.phone} required />
        </Field>
        <Field>
          <FieldLabel htmlFor="name">姓名</FieldLabel>
          <Input id="name" name="name" placeholder="如：陈先生" defaultValue={state.name} required />
        </Field>
        {state.error && <FieldError>{state.error}</FieldError>}
        <Button type="submit" size="lg" disabled={pending}>{pending ? '查询中…' : '查询会员卡'}</Button>
      </FieldGroup>
    </form>
  )
}
