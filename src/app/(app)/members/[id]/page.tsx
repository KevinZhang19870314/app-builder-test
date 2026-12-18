// 会员详情：会员卡信息、消费与次数记录（次卡带剩余次数走势）、全部预约记录（可直接签到、取消）。
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CalendarPlusIcon, PencilIcon, WalletIcon } from 'lucide-react'
import { DetailList } from '@/blocks/app/detail-list'
import { StatCards } from '@/blocks/app/stat-cards'
import { TrendChart } from '@/blocks/app/trend-chart'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PageHeader } from '@/kit/shell/page-header'
import { BookingActions } from '@/features/gym/booking-actions'
import { diffDays, monthDay, todayStr, weekdayLabel } from '@/features/gym/dates'
import { ConfirmDelete } from '@/features/gym/confirm-delete'
import { Flash } from '@/features/gym/flash'
import { courseTypeOptions, formatMoney, optionLabel, recordKindOptions } from '@/features/gym/options'
import { BookingStatusBadge, CardTypeBadge, MemberStatusBadge, RecordKindBadge } from '@/features/gym/status-badge'
import { membersCrud as crud } from '@/server/entities/members'
import { memberBookings, type Member } from '@/server/gym/queries'
import { memberRecordsOf, timesHistoryOf } from '@/server/gym/records'
import { cancelAction, checkInAction } from '../../bookings/actions'
import { deleteAction } from '../actions'

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<{ booked?: string }> }) {
  const id = Number((await params).id)
  const { booked } = await searchParams
  const m = (Number.isInteger(id) ? await crud.get(id) : null) as Member | null
  if (!m) notFound()
  const isTimes = m.cardType === 'times'
  const [rows, records, history] = await Promise.all([memberBookings(id), memberRecordsOf(id), isTimes ? timesHistoryOf(id) : Promise.resolve([])])
  const spent = records.reduce((sum, r) => sum + Number(r.amount ?? 0), 0)
  const paid = records.filter(r => r.amount !== null).length
  const today = todayStr()
  const left = m.endDate ? diffDays(today, m.endDate) : null
  // 次卡按流水里的签到扣次算（含历史到店），期限卡按预约里的已签到算。
  const attended = isTimes ? records.filter(r => r.kind === 'checkin').length : rows.filter(r => r.status === 'checked_in').length
  const upcoming = rows.filter(r => r.status === 'booked' && r.date >= today).length
  return (
    <>
      <Flash message={booked ? '预约成功' : undefined} />
      <PageHeader
        title={m.name}
        description={`会员编号 M${String(m.id).padStart(5, '0')} · ${m.phone ?? '未留手机号'}`}
        actions={(
          <>
            <Button asChild variant="outline"><Link href={`/members/${id}/edit`}><PencilIcon data-icon="inline-start" />编辑资料</Link></Button>
            <Button asChild variant="outline"><Link href={`/members/${id}/renew`}><WalletIcon data-icon="inline-start" />微信续费</Link></Button>
            <Button asChild><Link href={`/bookings/new?memberId=${id}`}><CalendarPlusIcon data-icon="inline-start" />预约课程</Link></Button>
          </>
        )}
      />
      <div className="flex flex-col gap-6">
        <StatCards items={[
          { label: '剩余有效期', value: left === null ? '—' : left < 0 ? '已过期' : `${left} 天`, hint: m.endDate ? `${m.endDate} 到期` : undefined },
          { label: '剩余次数', value: m.cardType === 'times' ? `${m.remainingTimes ?? 0} 次` : '不限', hint: m.cardType === 'times' ? '签到一次扣 1 次' : '期限卡不限次数' },
          { label: '累计签到', value: `${attended} 次`, hint: `待上课 ${upcoming} 节` },
          { label: '累计消费', value: formatMoney(spent), hint: `共 ${paid} 笔` },
        ]} />
        <DetailList title="会员卡" items={[
          { label: '卡类型', value: <CardTypeBadge type={m.cardType} /> },
          { label: '状态', value: <MemberStatusBadge status={m.status} /> },
          { label: '开卡日期', value: m.startDate },
          { label: '到期日期', value: m.endDate },
        ]} />
        {isTimes && history.length > 1 && (
          <TrendChart
            title="剩余次数变化"
            description="每次开卡、充值、签到后的剩余次数"
            data={history.map(h => ({ x: monthDay(h.on), left: h.after }))}
            series={[{ key: 'left', label: '剩余次数' }]}
          />
        )}
        <Card className="pb-0">
          <CardHeader>
            <CardTitle>消费与次数记录</CardTitle>
            <CardDescription>开卡、续卡、充值的金额，以及{isTimes ? '每次签到扣次后的剩余次数' : '期限卡的办理记录'}，按时间倒序</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">日期</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>说明</TableHead>
                  <TableHead className="text-right">消费金额</TableHead>
                  <TableHead className="text-right">次数变化</TableHead>
                  <TableHead className="pr-6 text-right">剩余次数</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.length === 0 && (
                  <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">还没有消费或次数记录</TableCell></TableRow>
                )}
                {records.map(r => (
                  <TableRow key={r.id}>
                    <TableCell className="pl-6 tabular-nums">{r.occurredOn}</TableCell>
                    <TableCell><RecordKindBadge kind={r.kind} /></TableCell>
                    <TableCell className="text-muted-foreground">{r.note ?? optionLabel(recordKindOptions, r.kind)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatMoney(r.amount)}</TableCell>
                    <TableCell className={`text-right tabular-nums ${(r.timesDelta ?? 0) < 0 ? 'text-muted-foreground' : 'text-primary'}`}>
                      {r.timesDelta === null ? '—' : r.timesDelta > 0 ? `+${r.timesDelta}` : r.timesDelta}
                    </TableCell>
                    <TableCell className="pr-6 text-right tabular-nums">{r.timesAfter ?? '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card className="pb-0">
          <CardHeader>
            <CardTitle>预约记录</CardTitle>
            <CardDescription>共 {rows.length} 条，按上课时间倒序</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">上课时间</TableHead>
                  <TableHead>课程</TableHead>
                  <TableHead>教练 / 教室</TableHead>
                  <TableHead>预约日期</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="pr-6 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 && (
                  <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">还没有预约记录，点右上角预约一节课</TableCell></TableRow>
                )}
                {rows.map(r => (
                  <TableRow key={r.id}>
                    <TableCell className="pl-6 tabular-nums">{r.date} {weekdayLabel(r.date)} {r.startTime}</TableCell>
                    <TableCell>
                      <Link href={`/courses/${r.courseId}`} className="font-medium hover:underline">{r.courseName}</Link>
                      <span className="ml-2 text-xs text-muted-foreground">{optionLabel(courseTypeOptions, r.courseType)}</span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{r.coach ?? '—'} · {r.room ?? '—'}</TableCell>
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
          <ConfirmDelete id={m.id} action={deleteAction} buttonLabel="删除该会员及其预约、消费记录" title={`删除会员：${m.name}`}
            description={`会同时删除 ${m.name} 的 ${rows.length} 条预约和 ${records.length} 条消费记录，删除后无法恢复。`} />
        </div>
      </div>
    </>
  )
}
