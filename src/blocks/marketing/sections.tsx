// 积木：官网常用区块。每个都只吃数据，不含文案；文案写在 src/data/ 里。
//   LogoCloud 客户墙 · FeatureGrid 卖点 · Steps 流程 · StatBand 数据条 · Pricing 价格
//   Testimonials 客户评价 · Faq 常见问题 · CtaBanner 行动号召 · SiteFooter 页脚
import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { CheckIcon, StarIcon } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { SectionHeading } from './section-heading'

type Heading = { id?: string, eyebrow?: string, title: string, subtitle?: string }
type Cta = { label: string, href: string }

export function LogoCloud({ title, logos }: { title?: string, logos: string[] }) {
  return (
    <section className="border-y bg-muted/40">
      <div className="mx-auto max-w-6xl px-6 py-10">
        {title && <p className="text-center text-sm text-muted-foreground">{title}</p>}
        <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {logos.map(l => <div key={l} className="text-center text-base font-semibold text-muted-foreground">{l}</div>)}
        </div>
      </div>
    </section>
  )
}

export type FeatureItem = { icon: LucideIcon, title: string, description: string }

export function FeatureGrid({ id, eyebrow, title, subtitle, items }: Heading & { items: FeatureItem[] }) {
  return (
    <section id={id} className="scroll-mt-20">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(it => (
            <Card key={it.title}>
              <CardHeader>
                <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><it.icon className="size-5" /></div>
                <CardTitle>{it.title}</CardTitle>
                <CardDescription>{it.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Steps({ id, eyebrow, title, subtitle, items }: Heading & { items: { title: string, description: string }[] }) {
  return (
    <section id={id} className="scroll-mt-20 bg-muted/40">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        <ol className="mt-14 grid gap-8 md:grid-cols-3">
          {items.map((s, i) => (
            <li key={s.title}>
              <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{i + 1}</span>
              <h3 className="mt-4 text-base font-medium text-foreground">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function StatBand({ items }: { items: { value: string, label: string }[] }) {
  return (
    <section>
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid grid-cols-2 gap-8 rounded-2xl border p-8 lg:grid-cols-4">
          {items.map(s => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-semibold text-foreground tabular-nums">{s.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export type Plan = {
  name: string
  price: string
  currency?: string
  unit?: string
  description: string
  features: string[]
  cta: Cta
  highlighted?: boolean
}

export function Pricing({ id, eyebrow, title, subtitle, plans }: Heading & { plans: Plan[] }) {
  return (
    <section id={id} className="scroll-mt-20 bg-muted/40">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        <div className={`mt-14 grid gap-6 ${plans.length === 2 ? 'mx-auto max-w-3xl md:grid-cols-2' : 'lg:grid-cols-3'}`}>
          {plans.map(p => (
            <Card key={p.name} className={p.highlighted ? 'shadow-xl ring-2 ring-primary' : ''}>
              <CardHeader className="gap-2">
                <div className="flex items-center justify-between">
                  <CardTitle>{p.name}</CardTitle>
                  {p.highlighted && <Badge>最受欢迎</Badge>}
                </div>
                <CardDescription>{p.description}</CardDescription>
                <p className="mt-4 flex items-baseline gap-1">
                  {p.unit && <span className="text-base text-muted-foreground">{p.currency ?? '¥'}</span>}
                  <span className="text-4xl font-semibold text-foreground tabular-nums">{p.price}</span>
                  {p.unit && <span className="text-sm text-muted-foreground">{p.unit}</span>}
                </p>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-3">
                  {p.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-sm text-foreground">
                      <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />{f}
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="border-t p-4">
                <Button asChild size="lg" className="w-full" variant={p.highlighted ? 'default' : 'outline'}>
                  <Link href={p.cta.href}>{p.cta.label}</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Testimonials({ id, eyebrow, title, subtitle, items }: Heading & { items: { quote: string, name: string, role: string }[] }) {
  return (
    <section id={id} className="scroll-mt-20">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {items.map(t => (
            <Card key={t.name}>
              <CardContent className="flex h-full flex-col gap-6">
                <div className="flex gap-0.5 text-primary">
                  {Array.from({ length: 5 }, (_, i) => <StarIcon key={i} className="size-4 fill-current" />)}
                </div>
                <p className="flex-1 text-sm leading-relaxed text-foreground">“{t.quote}”</p>
                <div className="flex items-center gap-3">
                  <Avatar><AvatarFallback>{t.name.slice(0, 1)}</AvatarFallback></Avatar>
                  <div>
                    <p className="text-sm font-medium text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Faq({ id, eyebrow, title, subtitle, items }: Heading & { items: { question: string, answer: string }[] }) {
  return (
    <section id={id} className="scroll-mt-20 bg-muted/40">
      <div className="mx-auto max-w-3xl px-6 py-20 sm:py-28">
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
        <Card className="mt-12 px-6 py-2">
          <Accordion type="single" collapsible>
            {items.map(f => (
              <AccordionItem key={f.question} value={f.question}>
                <AccordionTrigger>{f.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Card>
      </div>
    </section>
  )
}

export function CtaBanner({ title, subtitle, primaryCta, secondaryCta }: { title: string, subtitle?: string, primaryCta: Cta, secondaryCta?: Cta }) {
  return (
    <section>
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="rounded-3xl bg-primary px-6 py-16 text-center text-primary-foreground sm:px-16">
          <h2 className="text-3xl font-semibold sm:text-4xl">{title}</h2>
          {subtitle && <p className="mt-4 text-base opacity-90">{subtitle}</p>}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" variant="secondary"><Link href={primaryCta.href}>{primaryCta.label}</Link></Button>
            {secondaryCta && (
              <Button asChild size="lg" variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                <Link href={secondaryCta.href}>{secondaryCta.label}</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export function SiteFooter({ brand, note, columns, copyright }: {
  brand: { name: string, tagline?: string }
  note?: string
  columns: { title: string, links: { label: string, href: string }[] }[]
  copyright: string
}) {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-4">
        <div>
          <p className="font-semibold text-foreground">{brand.name}</p>
          {brand.tagline && <p className="mt-1 text-sm text-muted-foreground">{brand.tagline}</p>}
          {note && <p className="mt-4 text-xs text-muted-foreground">{note}</p>}
        </div>
        {columns.map(c => (
          <div key={c.title}>
            <p className="text-sm font-medium text-foreground">{c.title}</p>
            <ul className="mt-4 space-y-2">
              {c.links.map(l => <li key={l.label}><Link href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{l.label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-6xl px-6 py-6 text-xs text-muted-foreground">{copyright}</p>
      </div>
    </footer>
  )
}
