'use client'
// 积木：趋势图（面积图，可多条线）。数据：[{ x: '1月', 收入: 120, 支出: 80 }]，series 写要画哪几列。
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

export function TrendChart({ title, description, data, series }: {
  title: string
  description?: string
  data: Record<string, string | number>[]
  series: { key: string, label: string }[]
}) {
  const config = Object.fromEntries(series.map((s, i) => [s.key, { label: s.label, color: `var(--chart-${(i % 5) + 1})` }])) satisfies ChartConfig
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-72 w-full">
          <AreaChart data={data} margin={{ left: 4, right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="x" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickLine={false} axisLine={false} width={48} />
            <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
            <ChartLegend content={<ChartLegendContent />} />
            {series.map(s => (
              <Area key={s.key} dataKey={s.key} type="monotone" fill={`var(--color-${s.key})`} fillOpacity={0.15} stroke={`var(--color-${s.key})`} strokeWidth={2} />
            ))}
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
