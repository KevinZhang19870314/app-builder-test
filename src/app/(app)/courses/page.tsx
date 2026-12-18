// 课程表：按周查看，每节课显示已约 / 容量。
import Link from 'next/link'
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { PageHeader } from '@/kit/shell/page-header'
import { addDays, isDateStr, monthDay, todayStr, weekdayLabel, weekStart } from '@/features/gym/dates'
import { courseTypeOptions, optionLabel } from '@/features/gym/options'
import { coursesBetween } from '@/server/gym/queries'

export default async function Page({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const { week } = await searchParams
  const today = todayStr()
  const monday = weekStart(isDateStr(week) ? week : today)
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const list = await coursesBetween(monday, days[6])
  const booked = list.reduce((s, c) => s + c.booked, 0)
  const capacity = list.reduce((s, c) => s + c.capacity, 0)
  return (
    <>
      <PageHeader
        title="课程表"
        description={`${monthDay(monday)} – ${monthDay(days[6])}，共 ${list.length} 节课，已约 ${booked} / ${capacity} 个名额。`}
        actions={(
          <>
            <Button asChild variant="outline" size="icon" aria-label="上一周"><Link href={`/courses?week=${addDays(monday, -7)}`}><ChevronLeftIcon /></Link></Button>
            <Button asChild variant="outline"><Link href="/courses">本周</Link></Button>
            <Button asChild variant="outline" size="icon" aria-label="下一周"><Link href={`/courses?week=${addDays(monday, 7)}`}><ChevronRightIcon /></Link></Button>
            <Button asChild><Link href="/courses/new"><PlusIcon data-icon="inline-start" />新建课程</Link></Button>
          </>
        )}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {days.map(date => {
          const items = list.filter(c => c.date === date)
          const isToday = date === today
          return (
            <Card key={date} className={isToday ? 'border-primary' : ''}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{weekdayLabel(date)}</span>
                  <span className="flex items-center gap-2 text-sm font-normal text-muted-foreground tabular-nums">
                    {isToday && <Badge>今天</Badge>}
                    {monthDay(date)}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {items.length === 0 && (
                  <Link href={`/courses/new?date=${date}`} className="rounded-lg border border-dashed p-3 text-center text-xs text-muted-foreground transition-colors hover:bg-muted/50">
                    暂无课程，点这里排一节
                  </Link>
                )}
                {items.map(c => {
                  const full = c.booked >= c.capacity
                  return (
                    <Link key={c.id} href={`/courses/${c.id}`} className={`flex flex-col gap-2 rounded-lg border p-3 transition-colors hover:bg-muted/50 ${date < today ? 'opacity-60' : ''}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium tabular-nums">{c.startTime}</span>
                        {full ? <Badge variant="destructive">已满</Badge> : <Badge variant="secondary">{optionLabel(courseTypeOptions, c.type)}</Badge>}
                      </div>
                      <p className="text-sm">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.coach ?? '—'} · {c.room ?? '—'} · {c.duration ?? '—'} 分钟</p>
                      <div className="flex items-center gap-2">
                        <Progress value={Math.min(100, (c.booked / c.capacity) * 100)} className="flex-1" />
                        <span className="text-xs tabular-nums text-muted-foreground">{c.booked}/{c.capacity}</span>
                      </div>
                    </Link>
                  )
                })}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </>
  )
}
