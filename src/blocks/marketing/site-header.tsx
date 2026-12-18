// 积木：官网顶部导航（桌面横排，手机收进抽屉）。
import Link from 'next/link'
import { MenuIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

export type SiteNavItem = { label: string, href: string }

export function SiteHeader({ brand, nav, primaryCta, secondaryCta }: {
  brand: { name: string, tagline?: string }
  nav: SiteNavItem[]
  primaryCta?: { label: string, href: string }
  secondaryCta?: { label: string, href: string }
}) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">{brand.name.slice(0, 1)}</span>
          <span className="font-semibold text-foreground">{brand.name}</span>
          {brand.tagline && <span className="hidden text-sm text-muted-foreground sm:inline">· {brand.tagline}</span>}
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {nav.map(n => (
            <Button key={n.href} asChild variant="ghost" size="sm"><a href={n.href}>{n.label}</a></Button>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {secondaryCta && <Button asChild variant="ghost" size="sm"><Link href={secondaryCta.href}>{secondaryCta.label}</Link></Button>}
          {primaryCta && <Button asChild size="sm"><Link href={primaryCta.href}>{primaryCta.label}</Link></Button>}
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="打开菜单"><MenuIcon /></Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader><SheetTitle>{brand.name}</SheetTitle></SheetHeader>
            <nav className="flex flex-col gap-1 px-4">
              {nav.map(n => <Button key={n.href} asChild variant="ghost" className="justify-start"><a href={n.href}>{n.label}</a></Button>)}
              {primaryCta && <Button asChild className="mt-4"><Link href={primaryCta.href}>{primaryCta.label}</Link></Button>}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
