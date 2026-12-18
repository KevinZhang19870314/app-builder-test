// 概览：上面的数字实时查数据库，趋势图和动态用演示数据。
import { count, eq, sum } from 'drizzle-orm'
import { CrownIcon, TicketIcon, UsersIcon, WalletIcon } from 'lucide-react'
import { StatCards } from '@/blocks/app/stat-cards'
import { Timeline } from '@/blocks/app/timeline'
import { TrendChart } from '@/blocks/app/trend-chart'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { db } from '@/kit/db'
import { PageHeader } from '@/kit/shell/page-header'
import { monthlyRevenue, recentActivity } from '@/data/dashboard'
import { customers, tickets } from '@/server/db/schema'

export default async function DashboardPage() {
  const d = await db()
  const [[c], [vip], [open], [total]] = await Promise.all([
    d.select({ n: count() }).from(customers),
    d.select({ n: count() }).from(customers).where(eq(customers.level, 'vip')),
    d.select({ n: count() }).from(tickets).where(eq(tickets.status, 'todo')),
    d.select({ s: sum(customers.amount) }).from(customers),
  ])
  const money = Number(total?.s ?? 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return (
    <>
      <PageHeader title="概览" description="客户与工单的整体情况。" />
      <div className="flex flex-col gap-6">
        <StatCards items={[
          { label: '客户总数', value: String(c.n), icon: UsersIcon, change: '+8.2%', hint: '较上月' },
          { label: 'VIP 客户', value: String(vip.n), icon: CrownIcon },
          { label: '待处理工单', value: String(open.n), icon: TicketIcon, change: '-2', trend: 'down', hint: '较昨天' },
          { label: '累计成交额', value: `¥ ${money}`, icon: WalletIcon },
        ]} />
        <div className="grid gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <TrendChart title="近 6 个月" description="成交额（万元）与新增客户数" data={monthlyRevenue} series={[{ key: '成交额', label: '成交额' }, { key: '新增客户', label: '新增客户' }]} />
          </div>
          <Card>
            <CardHeader><CardTitle>最新动态</CardTitle></CardHeader>
            <CardContent><Timeline items={recentActivity} /></CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
