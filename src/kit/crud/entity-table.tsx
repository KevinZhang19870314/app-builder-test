// 锁定文件：请勿修改。通用列表：搜索、表格、分页、编辑/删除。服务端组件。
import Link from 'next/link'
import { PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { type EntityRow, type EntitySpec, formatValue, listFields } from './spec'

export function EntityTable({ spec, rows, total, page, pageSize, q, deleteAction }: {
  spec: EntitySpec
  rows: EntityRow[]
  total: number
  page: number
  pageSize: number
  q: string
  deleteAction: (form: FormData) => Promise<void>
}) {
  const cols = listFields(spec)
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const href = (p: number) => `/${spec.path}?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form className="relative w-full sm:max-w-xs" action={`/${spec.path}`}>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" defaultValue={q} placeholder={`搜索${spec.label}`} className="pl-8" />
        </form>
        <Button asChild>
          <Link href={`/${spec.path}/new`}><PlusIcon data-icon="inline-start" />新建{spec.label}</Link>
        </Button>
      </div>
      <Card className="py-0">
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                {cols.map(c => <TableHead key={c.name} className="first:pl-4">{c.label}</TableHead>)}
                <TableHead className="w-24 pr-4 text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={cols.length + 1} className="h-32 text-center text-muted-foreground">
                    {q ? `没有找到包含「${q}」的${spec.label}` : `还没有${spec.label}，点右上角新建一个`}
                  </TableCell>
                </TableRow>
              )}
              {rows.map(row => (
                <TableRow key={row.id}>
                  {cols.map(c => (
                    <TableCell key={c.name} className="first:pl-4">
                      {c.type === 'money' ? <span className="tabular-nums">{formatValue(c, row[c.name])}</span> : formatValue(c, row[c.name])}
                    </TableCell>
                  ))}
                  <TableCell className="pr-4">
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="ghost" size="icon-sm" aria-label="编辑">
                        <Link href={`/${spec.path}/${row.id}`}><PencilIcon /></Link>
                      </Button>
                      <form action={deleteAction}>
                        <input type="hidden" name="id" value={row.id} />
                        <Button type="submit" variant="ghost" size="icon-sm" aria-label="删除"><Trash2Icon /></Button>
                      </form>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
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
    </div>
  )
}
