// 左侧菜单（可改）。icon 用 lucide-react 的图标；group 相同的排在一组。
// npm run gen:entity 会把新菜单插在 // @gen:nav 这一行上面，请保留这行标记。
import { CalendarCheckIcon, CalendarDaysIcon, LayoutDashboardIcon, PlugIcon, UsersIcon } from 'lucide-react'
import type { NavItem } from '@/kit/shell/app-shell'

export const nav: NavItem[] = [
  { title: '总览', href: '/dashboard', icon: LayoutDashboardIcon },
  { title: '会员', href: '/members', icon: UsersIcon, group: '门店' },
  { title: '课程表', href: '/courses', icon: CalendarDaysIcon, group: '门店' },
  { title: '预约', href: '/bookings', icon: CalendarCheckIcon, group: '门店' },
  // @gen:nav
  { title: '集成状态', href: '/integrations', icon: PlugIcon, group: '系统' },
]
