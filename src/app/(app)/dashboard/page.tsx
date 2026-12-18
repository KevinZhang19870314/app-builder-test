// 总览：今日课程、今日预约、有效会员、即将到期，全部实时查数据库。
import Link from 'next/link'
import { CalendarClockIcon, CalendarDaysIcon, CalendarPlusIcon, HourglassIcon, UserCheckIcon } from 'lucide-react'
import { StatCards } from '@/blocks/app/stat-cards'
import { TrendChart } from '@/blocks/app/trend-chart'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PageHeader } from '@/kit/shell/page-header'
import { diffDays, monthDay, weekdayLabel } from '@/features/gym/dates'
import { courseTypeOptions, optionLabel } from '@/features/gym/options'
import { CardTypeBadge } from '@/features/gym/status-badge'
import { dashboardData } from '@/server/gym/queries'

export default async function DashboardPage() {
  const data = await dashboardData()
  const trend = data.trend.map(t => ({ x: `${weekdayLabel(t.date)} ${monthDay(t.date)}`, 预约: t.booked, 签到: t.checkedIn }))
  return (
    <>
      <PageHeader
        title="总览"
        description={`今天是 ${monthDay(data.today)} ${weekdayLabel(data.today)}，门店课程与会员的实时情况。`}
        actions={<Button asChild><Link href="/bookings/new"><CalendarPlusIcon data-icon="inline-start" />新建预约</Link></Button>}
      />
      <div className="flex flex-col gap-6">
        <StatCards items={[
          { label: '今日课程', value: String(data.todayCourses.length), icon: CalendarDaysIcon, hint: '节' },
          { label: '今日预约', value: String(data.todayBookings), icon: CalendarClockIcon, hint: '人次（不含已取消）' },
          { label: '有效会员', value: String(data.activeMembers), icon: UserCheckIcon, hint: '状态有效且未过期' },
          { label: '7 天内到期', value: String(data.expiring.length), icon: HourglassIcon, hint: '位会员需要提醒续卡' },
        ]} />
        <div className="grid gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <TrendChart title="本周预约趋势" description="按上课日期统计，每天的预约人次与签到人次" data={trend} series={[{ key: '预约', label: '预约' }, { key: '签到', label: '签到' }]} />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>今日课程</CardTitle>
              <CardDescription>已约人数 / 容量</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {data.todayCourses.length === 0 && <p className="text-sm text-muted-foreground">今天没有排课，去课程表新建一节。</p>}
              {data.todayCourses.map(c => (
                <Link key={c.id} href={`/courses/${c.id}`} className="flex flex-col gap-2 rounded-lg border p-3 transition-colors hover:bg-muted/50">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{c.startTime} {c.name}</p>
                    <span className="text-sm tabular-nums text-muted-foreground">{c.booked}/{c.capacity}</span>
                  </div>
                  <Progress value={Math.min(100, (c.booked / c.capacity) * 100)} />
                  <p className="text-xs text-muted-foreground">{optionLabel(courseTypeOptions, c.type)} · {c.coach ?? '—'} · {c.room ?? '—'}</p>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
        <Card className="pb-0">
          <CardHeader>
            <CardTitle>即将到期会员</CardTitle>
            <CardDescription>7 天内到期的有效会员，建议前台联系续卡</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">姓名</TableHead>
                  <TableHead>手机号</TableHead>
                  <TableHead>卡类型</TableHead>
                  <TableHead>到期日期</TableHead>
                  <TableHead className="pr-6 text-right">剩余天数</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.expiring.length === 0 && (
                  <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">7 天内没有到期的会员</TableCell></TableRow>
                )}
                {data.expiring.map(m => {
                  const left = m.endDate ? diffDays(data.today, m.endDate) : 0
                  return (
                    <TableRow key={m.id}>
                      <TableCell className="pl-6"><Link href={`/members/${m.id}`} className="font-medium hover:underline">{m.name}</Link></TableCell>
                      <TableCell className="tabular-nums">{m.phone ?? '—'}</TableCell>
                      <TableCell><CardTypeBadge type={m.cardType} /></TableCell>
                      <TableCell className="tabular-nums">{m.endDate}</TableCell>
                      <TableCell className={`pr-6 text-right tabular-nums ${left <= 3 ? 'text-destructive' : ''}`}>{left === 0 ? '今天到期' : `${left} 天`}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
