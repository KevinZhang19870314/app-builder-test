// 登录后的页面都套这个外壳（侧边栏 + 顶栏）。没登录会跳到 /login。
import { redirect } from 'next/navigation'
import { requireUser, signOut } from '@/kit/auth'
import { AppShell } from '@/kit/shell/app-shell'
import { site } from '@/data/site'
import { nav } from './nav'

async function signOutAction() {
  'use server'
  await signOut()
  redirect('/login')
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  return (
    <AppShell brand={site.brand} nav={nav} user={user} signOutAction={signOutAction}>
      {children}
    </AppShell>
  )
}
