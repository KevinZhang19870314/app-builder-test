// 课程详情：课程信息 + 预约名单（签到、取消）。
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CalendarPlusIcon, PencilIcon } from 'lucide-react'
import { DetailList } from '@/blocks/app/detail-list'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PageHeader } from '@/kit/shell/page-header'
import { BookingActions } from '@/features/gym/booking-actions'
import { monthDay, todayStr, weekdayLabel } from '@/features/gym/dates'
import { ConfirmDelete } from '@/features/gym/confirm-delete'
import { Flash } from '@/features/gym/flash'
import { courseTypeOptions, optionLabel } from '@/features/gym/options'
import { BookingStatusBadge, CardTypeBadge } from '@/features/gym/status-badge'
import { courseRoster, courseWithSeats } from '@/server/gym/queries'
import { cancelAction, checkInAction } from '../../bookings/actions'
import { deleteAction } from '../actions'

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<{ booked?: string }> }) {
  const id = Number((await params).id)
  const { booked } = await searchParams
  const c = Number.isInteger(id) ? await courseWithSeats(id) : null
  if (!c) notFound()
  const roster = await courseRoster(id)
  const today = todayStr()
  const full = c.booked >= c.capacity
  const canBook = c.date >= today && !full
  return (
    <>
      <Flash message={booked ? '预约成功' : undefined} />
      <PageHeader
        title={c.name}
        description={`${monthDay(c.date)} ${weekdayLabel(c.date)} ${c.startTime} · ${c.coach ?? '—'} · ${c.room ?? '—'}`}
        actions={(
          <>
            <Button asChild variant="outline"><Link href={`/courses/${id}/edit`}><PencilIcon data-icon="inline-start" />编辑课程</Link></Button>
            {canBook && <Button asChild><Link href={`/bookings/new?courseId=${id}`}><CalendarPlusIcon data-icon="inline-start" />为会员预约</Link></Button>}
          </>
        )}
      />
      <div className="flex flex-col gap-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <DetailList title="课程信息" items={[
              { label: '类型', value: optionLabel(courseTypeOptions, c.type) },
              { label: '教练', value: c.coach },
              { label: '上课日期', value: `${c.date} ${weekdayLabel(c.date)}` },
              { label: '开始时间', value: c.startTime },
              { label: '时长', value: c.duration ? `${c.duration} 分钟` : null },
              { label: '教室', value: c.room },
            ]} />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>名额</CardTitle>
              <CardDescription>{c.date < today ? '课程已结束' : full ? '已满员，不能再预约' : `还剩 ${c.capacity - c.booked} 个名额`}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p className="text-3xl font-semibold tabular-nums">{c.booked}<span className="text-base font-normal text-muted-foreground"> / {c.capacity}</span></p>
              <Progress value={Math.min(100, (c.booked / c.capacity) * 100)} />
            </CardContent>
          </Card>
        </div>
        <Card className="pb-0">
          <CardHeader>
            <CardTitle>预约名单</CardTitle>
            <CardDescription>上课前在这里签到，次卡会员签到时自动扣 1 次</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">会员</TableHead>
                  <TableHead>手机号</TableHead>
                  <TableHead>卡类型</TableHead>
                  <TableHead>预约日期</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="pr-6 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roster.length === 0 && (
                  <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">还没有人预约这节课</TableCell></TableRow>
                )}
                {roster.map(r => (
                  <TableRow key={r.id}>
                    <TableCell className="pl-6"><Link href={`/members/${r.memberId}`} className="font-medium hover:underline">{r.memberName}</Link></TableCell>
                    <TableCell className="tabular-nums">{r.phone ?? '—'}</TableCell>
                    <TableCell>
                      <CardTypeBadge type={r.cardType} />
                      {r.cardType === 'times' && <span className="ml-2 text-xs tabular-nums text-muted-foreground">剩 {r.remainingTimes ?? 0} 次</span>}
                    </TableCell>
                    <TableCell className="tabular-nums">{r.bookingDate ?? '—'}</TableCell>
                    <TableCell><BookingStatusBadge status={r.status} /></TableCell>
                    <TableCell className="pr-6"><BookingActions id={r.id} status={r.status} checkIn={checkInAction} cancel={cancelAction} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <div className="flex justify-end">
          <ConfirmDelete id={c.id} action={deleteAction} buttonLabel="删除课程及其预约" title={`删除课程：${c.name}`}
            description={`会同时删除这节课的全部预约记录，删除后无法恢复。`} />
        </div>
      </div>
    </>
  )
}
