// 列表页共用：搜索 + 状态筛选、分页。服务端组件（用普通表单和链接，不需要客户端代码）。
import Link from 'next/link'
import { SearchIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Option } from './options'

export function FilterBar({ action, q, placeholder, status, statusOptions, extra, actions }: {
  action: string
  q: string
  placeholder: string
  status: string
  statusOptions: Option[]
  extra?: React.ReactNode
  actions?: React.ReactNode
}) {
  const href = (s: string) => `${action}?${new URLSearchParams({ ...(q ? { q } : {}), ...(s ? { status: s } : {}) })}`
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form className="flex w-full flex-col gap-2 sm:flex-row sm:items-center" action={action}>
          <div className="relative w-full sm:max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input name="q" defaultValue={q} placeholder={placeholder} className="pl-8" />
          </div>
          {status && <input type="hidden" name="status" value={status} />}
          {extra}
        </form>
        {actions}
      </div>
      <div className="flex flex-wrap gap-2">
        {[{ value: '', label: '全部' }, ...statusOptions].map(o => (
          <Button key={o.value || 'all'} asChild size="sm" variant={status === o.value ? 'secondary' : 'ghost'}>
            <Link href={href(o.value)}>{o.label}</Link>
          </Button>
        ))}
      </div>
    </div>
  )
}

export function Pager({ total, page, pageSize, href }: { total: number, page: number, pageSize: number, href: (p: number) => string }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  return (
    <div className="flex items-center justify-between text-sm text-muted-foreground">
      <span>共 {total} 条</span>
      <div className="flex items-center gap-2">
        <Button asChild variant="outline" size="sm" aria-disabled={page <= 1} className={page <= 1 ? 'pointer-events-none opacity-50' : ''}>
          <Link href={href(page - 1)}>上一页</Link>
        </Button>
        <span className="tabular-nums">{page} / {pages}</span>
        <Button asChild variant="outline" size="sm" aria-disabled={page >= pages} className={page >= pages ? 'pointer-events-none opacity-50' : ''}>
          <Link href={href(page + 1)}>下一页</Link>
        </Button>
      </div>
    </div>
  )
}
