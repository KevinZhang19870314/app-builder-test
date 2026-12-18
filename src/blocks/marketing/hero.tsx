// 积木：首屏（标题 + 说明 + 两个按钮 + 右侧产品示意面板）。
import Link from 'next/link'
import { ArrowRightIcon, TrendingUpIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export type HeroPanel = {
  title: string
  amount: string
  change?: string
  bars: number[]
  rows: { label: string, value: string }[]
}

export function Hero({ badge, title, highlight, subtitle, primaryCta, secondaryCta, note, panel }: {
  badge?: string
  title: string
  highlight?: string
  subtitle: string
  primaryCta: { label: string, href: string }
  secondaryCta?: { label: string, href: string }
  note?: string
  panel?: HeroPanel
}) {
  const max = panel ? Math.max(...panel.bars, 1) : 1
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-96 bg-gradient-to-b from-accent/70 to-transparent" />
      <div className={`mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:py-28 ${panel ? 'lg:grid-cols-2' : ''}`}>
        <div className={panel ? '' : 'mx-auto max-w-3xl text-center'}>
          {badge && <Badge variant="secondary" className="mb-6">{badge}</Badge>}
          <h1 className="text-4xl leading-tight font-semibold text-foreground sm:text-5xl">
            {title}
            {highlight && <><br /><span className="text-primary">{highlight}</span></>}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">{subtitle}</p>
          <div className={`mt-8 flex flex-col gap-3 sm:flex-row ${panel ? '' : 'sm:justify-center'}`}>
            <Button asChild size="lg" className="h-11 px-5 text-base">
              <Link href={primaryCta.href}>{primaryCta.label}<ArrowRightIcon data-icon="inline-end" /></Link>
            </Button>
            {secondaryCta && (
              <Button asChild size="lg" variant="outline" className="h-11 px-5 text-base">
                <Link href={secondaryCta.href}>{secondaryCta.label}</Link>
              </Button>
            )}
          </div>
          {note && <p className="mt-4 text-sm text-muted-foreground">{note}</p>}
        </div>
        {panel && (
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">{panel.title}</CardTitle>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-semibold text-foreground tabular-nums">{panel.amount}</span>
                {panel.change && (
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-chart-2">
                    <TrendingUpIcon className="size-4" />{panel.change}
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex h-36 items-end gap-2">
                {panel.bars.map((v, i) => (
                  <div key={i} className="flex-1 rounded-t-md bg-primary/80" style={{ height: `${Math.round((v / max) * 100)}%` }} />
                ))}
              </div>
              <div className="divide-y divide-border rounded-lg border">
                {panel.rows.map(r => (
                  <div key={r.label} className="flex items-center justify-between px-4 py-3">
                    <span className="text-sm text-muted-foreground">{r.label}</span>
                    <span className="text-sm font-medium text-foreground tabular-nums">{r.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </section>
  )
}
