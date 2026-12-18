// 登录后的页面都套这个外壳（侧边栏 + 顶栏）。没登录会跳到 /login。
import { redirect } from 'next/navigation'
import { requireUser, signOut } from '@/kit/auth'
import { AppShell } from '@/kit/shell/app-shell'
import { site } from '@/data/site'
import { headingColor } from '@/server/theme'
import { nav } from './nav'

async function signOutAction() {
  'use server'
  await signOut()
  redirect('/login')
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  const heading = headingColor()
  return (
    <>
      {/* 凭据管理里配了 THEME_HEADING_COLOR 时，覆盖页面标题颜色（值已在服务端校验过格式） */}
      {heading && <style>{`:root{--page-title:${heading}}`}</style>}
      <AppShell brand={site.brand} nav={nav} user={user} signOutAction={signOutAction}>
        {children}
      </AppShell>
    </>
  )
}
