'use server'
import { redirect } from 'next/navigation'
import { signIn } from '@/kit/auth'

export async function signInAction(_state: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const ok = await signIn(String(form.get('email') ?? ''), String(form.get('password') ?? ''))
  if (!ok) return { error: '邮箱或密码不对' }
  redirect('/dashboard')
}
