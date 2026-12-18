'use client'
// 锁定文件：请勿修改。通用表单：按字段描述渲染输入框，提交给 Server Action，显示校验错误。
// 校验失败时保留用户已填的内容（React 19 提交后会重置表单，这里用提交的值重建表单）。
import Link from 'next/link'
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Field as FieldBox, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import type { EntitySpec, Field } from './spec'

export type FormState = { errors?: Record<string, string>, message?: string }
type InnerState = FormState & { values?: Record<string, unknown>, attempt: number }

function control(f: Field, value: unknown, invalid: boolean) {
  const common = { id: f.name, name: f.name, 'aria-invalid': invalid || undefined, placeholder: f.placeholder }
  const str = value === null || value === undefined ? '' : String(value)
  switch (f.type) {
    case 'longtext': return <Textarea {...common} defaultValue={str} rows={4} />
    case 'int': return <Input {...common} defaultValue={str} inputMode="numeric" />
    case 'money': return <Input {...common} defaultValue={str} inputMode="decimal" placeholder={f.placeholder ?? '0.00'} />
    case 'date': return <Input {...common} type="date" defaultValue={str.slice(0, 10)} />
    case 'email': return <Input {...common} type="email" defaultValue={str} />
    case 'phone': return <Input {...common} type="tel" defaultValue={str} />
    case 'bool': return <Switch id={f.name} name={f.name} defaultChecked={value === true || value === 'on' || value === 'true'} />
    case 'enum': return (
      <Select name={f.name} defaultValue={str || undefined}>
        <SelectTrigger id={f.name} aria-invalid={invalid || undefined} className="w-full"><SelectValue placeholder={`选择${f.label}`} /></SelectTrigger>
        <SelectContent>
          {f.options?.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
        </SelectContent>
      </Select>
    )
    default: return <Input {...common} defaultValue={str} />
  }
}

export function EntityForm({ spec, action, values = {}, submitLabel = '保存' }: {
  spec: EntitySpec
  action: (state: FormState, form: FormData) => Promise<FormState>
  values?: Record<string, unknown>
  submitLabel?: string
}) {
  const [state, formAction, pending] = useActionState<InnerState, FormData>(async (prev, form) => {
    const submitted: Record<string, unknown> = {}
    for (const f of spec.fields) submitted[f.name] = f.type === 'bool' ? form.get(f.name) === 'on' : (form.get(f.name) ?? '')
    const res = await action({ errors: prev.errors, message: prev.message }, form)
    return { ...res, values: submitted, attempt: prev.attempt + 1 }
  }, { attempt: 0 })
  const current = state.values ?? values
  return (
    <form action={formAction} key={state.attempt}>
      <Card>
        <CardContent>
          <FieldGroup className="grid gap-6 sm:grid-cols-2">
            {spec.fields.map(f => {
              const err = state.errors?.[f.name]
              return (
                <FieldBox key={f.name} data-invalid={!!err || undefined} className={f.type === 'longtext' ? 'sm:col-span-2' : ''}>
                  <FieldLabel htmlFor={f.name}>{f.label}{f.required && <span className="text-destructive">*</span>}</FieldLabel>
                  {control(f, current[f.name], !!err)}
                  {err && <FieldError>{err}</FieldError>}
                </FieldBox>
              )
            })}
          </FieldGroup>
          {state.message && <p className="mt-4 text-sm text-destructive">{state.message}</p>}
        </CardContent>
        <CardFooter className="justify-end gap-2 border-t">
          <Button asChild variant="outline"><Link href={`/${spec.path}`}>取消</Link></Button>
          <Button type="submit" disabled={pending}>{pending ? '保存中…' : submitLabel}</Button>
        </CardFooter>
      </Card>
    </form>
  )
}
