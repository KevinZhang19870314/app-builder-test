// 锁定文件：请勿修改。管理应用的外壳：左侧导航 + 顶栏 + 内容区。服务端组件。
//
//   <AppShell brand={{ name, tagline }} nav={nav} user={user} signOutAction={signOutAction}>…</AppShell>
// nav 的每一项：{ title, href, icon }，icon 是 lucide-react 的图标组件；可用 group 分组。
import type { LucideIcon } from 'lucide-react'
import { LogOutIcon } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger,
} from '@/components/ui/sidebar'
import { NavLink } from './nav-link'

export type NavItem = { title: string, href: string, icon: LucideIcon, group?: string }

export function AppShell({ brand, nav, user, signOutAction, children }: {
  brand: { name: string, tagline?: string }
  nav: NavItem[]
  user: { name: string, email: string, role: string }
  signOutAction: () => Promise<void>
  children: React.ReactNode
}) {
  const groups = [...new Set(nav.map(n => n.group ?? ''))]
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <div className="flex items-center gap-2 px-1 py-1.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
              {brand.name.slice(0, 1)}
            </div>
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-sm font-semibold">{brand.name}</p>
              {brand.tagline && <p className="truncate text-xs text-muted-foreground">{brand.tagline}</p>}
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          {groups.map(g => (
            <SidebarGroup key={g || 'main'}>
              {g && <SidebarGroupLabel>{g}</SidebarGroupLabel>}
              <SidebarGroupContent>
                <SidebarMenu>
                  {nav.filter(n => (n.group ?? '') === g).map(item => (
                    <SidebarMenuItem key={item.href}>
                      <NavLink href={item.href} title={item.title}>
                        <item.icon />
                        <span>{item.title}</span>
                      </NavLink>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter>
          <div className="flex items-center gap-2 px-1 py-1.5">
            <Avatar className="size-8"><AvatarFallback>{user.name.slice(0, 1)}</AvatarFallback></Avatar>
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
            <form action={signOutAction} className="group-data-[collapsible=icon]:hidden">
              <Button type="submit" variant="ghost" size="icon-sm" aria-label="退出登录"><LogOutIcon /></Button>
            </form>
          </div>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
          <SidebarTrigger />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <span className="text-sm text-muted-foreground">{brand.name}</span>
        </header>
        <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
