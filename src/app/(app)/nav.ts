// 左侧菜单（可改）。icon 用 lucide-react 的图标；group 相同的排在一组。
// npm run gen:entity 会把新菜单插在 // @gen:nav 这一行上面，请保留这行标记。
import { BotIcon, CreditCardIcon, LayoutDashboardIcon, PlugIcon, SquareKanbanIcon, TicketIcon, UsersIcon } from 'lucide-react'
import type { NavItem } from '@/kit/shell/app-shell'

export const nav: NavItem[] = [
  { title: '概览', href: '/dashboard', icon: LayoutDashboardIcon },
  { title: '客户', href: '/customers', icon: UsersIcon, group: '业务' },
  { title: '工单', href: '/tickets', icon: TicketIcon, group: '业务' },
  // @gen:nav
  { title: '工单看板', href: '/board', icon: SquareKanbanIcon, group: '业务' },
  { title: 'AI 助手', href: '/assistant', icon: BotIcon, group: '工具' },
  { title: '收银台', href: '/checkout', icon: CreditCardIcon, group: '工具' },
  { title: '集成状态', href: '/integrations', icon: PlugIcon, group: '系统' },
]
