'use client'
// 锁定文件：请勿修改。侧边栏链接：根据当前网址高亮。
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SidebarMenuButton } from '@/components/ui/sidebar'

export function NavLink({ href, title, children }: { href: string, title: string, children: React.ReactNode }) {
  const pathname = usePathname()
  const active = pathname === href || pathname.startsWith(`${href}/`)
  return (
    <SidebarMenuButton asChild isActive={active} tooltip={title}>
      <Link href={href}>{children}</Link>
    </SidebarMenuButton>
  )
}
