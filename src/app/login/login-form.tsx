'use client'
import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

export function LoginForm({ action, defaultEmail }: {
  action: (state: { error?: string }, form: FormData) => Promise<{ error?: string }>
  defaultEmail?: string
}) {
  const [state, formAction, pending] = useActionState(action, {})
  return (
    <form action={formAction}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">邮箱</FieldLabel>
          <Input id="email" name="email" type="email" defaultValue={defaultEmail} autoComplete="username" required />
        </Field>
        <Field data-invalid={!!state.error || undefined}>
          <FieldLabel htmlFor="password">密码</FieldLabel>
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
          {state.error && <FieldError>{state.error}</FieldError>}
        </Field>
        <Button type="submit" size="lg" disabled={pending}>{pending ? '登录中…' : '登录'}</Button>
      </FieldGroup>
    </form>
  )
}
