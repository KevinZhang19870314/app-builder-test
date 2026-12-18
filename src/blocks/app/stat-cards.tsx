// 积木：统计卡片（一排 2~4 个关键数字）。
import type { LucideIcon } from 'lucide-react'
import { TrendingDownIcon, TrendingUpIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export type StatCard = { label: string, value: string, change?: string, trend?: 'up' | 'down', hint?: string, icon?: LucideIcon }

export function StatCards({ items }: { items: StatCard[] }) {
  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${items.length >= 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'}`}>
      {items.map(s => (
        <Card key={s.label}>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
            {s.icon && <s.icon className="size-4 text-muted-foreground" />}
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums">{s.value}</p>
            {(s.change || s.hint) && (
              <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                {s.change && (
                  <span className={`inline-flex items-center gap-0.5 font-medium ${s.trend === 'down' ? 'text-destructive' : 'text-chart-2'}`}>
                    {s.trend === 'down' ? <TrendingDownIcon className="size-3.5" /> : <TrendingUpIcon className="size-3.5" />}{s.change}
                  </span>
                )}
                {s.hint}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
