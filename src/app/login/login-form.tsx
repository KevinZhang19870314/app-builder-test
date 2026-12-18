'use client'
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

type State = { error?: string, email?: string }

export function LoginForm({ action, defaultEmail }: {
  action: (state: { error?: string }, form: FormData) => Promise<{ error?: string }>
  defaultEmail?: string
}) {
  // 登录失败时保留刚输入的邮箱（React 19 提交后会重置表单）。
  const [state, formAction, pending] = useActionState<State, FormData>(async (prev, form) => {
    const res = await action({ error: prev.error }, form)
    return { ...res, email: String(form.get('email') ?? '') }
  }, {})
  return (
    <form action={formAction} key={state.email ?? ''}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">邮箱</FieldLabel>
          <Input id="email" name="email" type="email" defaultValue={state.email ?? defaultEmail} autoComplete="username" required />
        </Field>
        <Field data-invalid={!!state.error || undefined}>
          <FieldLabel htmlFor="password">密码</FieldLabel>
          <Input id="password" name="password" type="password" autoComplete="current-password" required autoFocus={!!state.error} />
          {state.error && <FieldError>{state.error}</FieldError>}
        </Field>
        <Button type="submit" size="lg" disabled={pending}>{pending ? '登录中…' : '登录'}</Button>
      </FieldGroup>
    </form>
  )
}
