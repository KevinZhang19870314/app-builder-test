// 会员列表：搜索姓名 / 手机号，按状态筛选，点姓名看详情。「最近到店」取最近一次已签到课程的上课时间。
import Link from 'next/link'
import { PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PageHeader } from '@/kit/shell/page-header'
import { todayStr } from '@/features/gym/dates'
import { FilterBar, Pager } from '@/features/gym/list-tools'
import { memberStatusOptions } from '@/features/gym/options'
import { CardTypeBadge, MemberStatusBadge } from '@/features/gym/status-badge'
import { listMembers } from '@/server/gym/queries'

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string, status?: string, page?: string }> }) {
  const { q = '', status = '', page = '1' } = await searchParams
  const data = await listMembers({ q, status, page: Math.max(1, Number(page) || 1) })
  const today = todayStr()
  const href = (p: number) => `/members?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), page: String(p) })}`
  return (
    <>
      <PageHeader title="全部会员" description="会员卡信息、有效期和剩余次数，点姓名查看预约记录。" />
      <div className="flex flex-col gap-4">
        <FilterBar
          action="/members"
          q={q}
          placeholder="搜索姓名或手机号"
          status={status}
          statusOptions={memberStatusOptions}
          actions={<Button asChild><Link href="/members/new"><PlusIcon data-icon="inline-start" />新建会员</Link></Button>}
        />
        <Card className="py-0">
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">姓名</TableHead>
                  <TableHead>手机号</TableHead>
                  <TableHead>卡类型</TableHead>
                  <TableHead>开卡日期</TableHead>
                  <TableHead>到期日期</TableHead>
                  <TableHead>最近到店</TableHead>
                  <TableHead className="text-right">剩余次数</TableHead>
                  <TableHead className="pr-4">状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                      {q || status ? '没有符合条件的会员' : '还没有会员，点右上角新建一个'}
                    </TableCell>
                  </TableRow>
                )}
                {data.rows.map(m => (
                  <TableRow key={m.id}>
                    <TableCell className="pl-4"><Link href={`/members/${m.id}`} className="font-medium hover:underline">{m.name}</Link></TableCell>
                    <TableCell className="tabular-nums">{m.phone ?? '—'}</TableCell>
                    <TableCell><CardTypeBadge type={m.cardType} /></TableCell>
                    <TableCell className="tabular-nums">{m.startDate ?? '—'}</TableCell>
                    <TableCell className={`tabular-nums ${m.endDate && m.endDate < today ? 'text-destructive' : ''}`}>{m.endDate ?? '—'}</TableCell>
                    <TableCell className={`tabular-nums ${m.lastVisitAt ? '' : 'text-muted-foreground'}`}>{m.lastVisitAt ?? '暂无'}</TableCell>
                    <TableCell className="text-right tabular-nums">{m.cardType === 'times' ? `${m.remainingTimes ?? 0} 次` : '不限'}</TableCell>
                    <TableCell className="pr-4"><MemberStatusBadge status={m.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Pager total={data.total} page={data.page} pageSize={data.pageSize} href={href} />
      </div>
    </>
  )
}
