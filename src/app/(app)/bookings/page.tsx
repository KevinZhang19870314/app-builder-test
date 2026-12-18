// 预约管理：按会员 / 课程搜索，按状态、上课日期筛选；已预约的可以签到或取消。
import Link from 'next/link'
import { PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PageHeader } from '@/kit/shell/page-header'
import { BookingActions } from '@/features/gym/booking-actions'
import { isDateStr, weekdayLabel } from '@/features/gym/dates'
import { Flash } from '@/features/gym/flash'
import { FilterBar, Pager } from '@/features/gym/list-tools'
import { bookingStatusOptions } from '@/features/gym/options'
import { BookingStatusBadge, CardTypeBadge } from '@/features/gym/status-badge'
import { listBookings } from '@/server/gym/queries'
import { cancelAction, checkInAction } from './actions'

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string, status?: string, date?: string, page?: string, booked?: string }> }) {
  const { q = '', status = '', date: rawDate = '', page = '1', booked } = await searchParams
  const date = isDateStr(rawDate) ? rawDate : ''
  const data = await listBookings({ q, status, date, page: Math.max(1, Number(page) || 1) })
  const href = (p: number) => `/bookings?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), ...(date ? { date } : {}), page: String(p) })}`
  return (
    <>
      <Flash message={booked ? '预约成功' : undefined} />
      <PageHeader title="预约" description="全部会员的约课记录。上课前签到，次卡会员签到时自动扣 1 次。" />
      <div className="flex flex-col gap-4">
        <FilterBar
          action="/bookings"
          q={q}
          placeholder="搜索会员、手机号或课程"
          status={status}
          statusOptions={bookingStatusOptions}
          extra={(
            <>
              <Input type="date" name="date" defaultValue={date} aria-label="上课日期" className="sm:w-44" />
              <Button type="submit" variant="outline">筛选</Button>
              {(q || date) && <Button asChild variant="ghost"><Link href={status ? `/bookings?status=${status}` : '/bookings'}>清除</Link></Button>}
            </>
          )}
          actions={<Button asChild><Link href="/bookings/new"><PlusIcon data-icon="inline-start" />新建预约</Link></Button>}
        />
        <Card className="py-0">
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">上课时间</TableHead>
                  <TableHead>课程</TableHead>
                  <TableHead>会员</TableHead>
                  <TableHead>卡类型</TableHead>
                  <TableHead>预约日期</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="pr-4 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                      {q || status || date ? '没有符合条件的预约' : '还没有预约，点右上角新建一个'}
                    </TableCell>
                  </TableRow>
                )}
                {data.rows.map(r => (
                  <TableRow key={r.id}>
                    <TableCell className="pl-4 tabular-nums">{r.date} {weekdayLabel(r.date)} {r.startTime}</TableCell>
                    <TableCell>
                      <Link href={`/courses/${r.courseId}`} className="font-medium hover:underline">{r.courseName}</Link>
                      <span className="ml-2 text-xs text-muted-foreground">{r.coach ?? ''}</span>
                    </TableCell>
                    <TableCell><Link href={`/members/${r.memberId}`} className="hover:underline">{r.memberName}</Link></TableCell>
                    <TableCell>
                      <CardTypeBadge type={r.cardType} />
                      {r.cardType === 'times' && <span className="ml-2 text-xs tabular-nums text-muted-foreground">剩 {r.remainingTimes ?? 0} 次</span>}
                    </TableCell>
                    <TableCell className="tabular-nums">{r.bookingDate ?? '—'}</TableCell>
                    <TableCell><BookingStatusBadge status={r.status} /></TableCell>
                    <TableCell className="pr-4"><BookingActions id={r.id} status={r.status} checkIn={checkInAction} cancel={cancelAction} /></TableCell>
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
