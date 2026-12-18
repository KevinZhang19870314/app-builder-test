// 页面骨架：决定有哪些区块、按什么顺序出现（可改）。删掉或挪动某一行即可；文案在 src/data/site.ts 里改。
import { Hero } from '@/blocks/marketing/hero'
import { CtaBanner, Faq, FeatureGrid, LogoCloud, Pricing, SiteFooter, StatBand, Steps, Testimonials } from '@/blocks/marketing/sections'
import { SiteHeader } from '@/blocks/marketing/site-header'
import { site } from '@/data/site'

export default function Home() {
  return (
    <div className="min-h-screen">
      <SiteHeader brand={site.brand} nav={site.nav} primaryCta={site.hero.primaryCta} />
      <main>
        <Hero {...site.hero} />
        <LogoCloud title={site.logos.title} logos={site.logos.items} />
        <FeatureGrid {...site.features} />
        <Steps {...site.steps} />
        <StatBand items={site.stats} />
        <Pricing {...site.pricing} />
        <Testimonials {...site.testimonials} />
        <Faq {...site.faq} />
        <CtaBanner {...site.cta} />
      </main>
      <SiteFooter brand={site.brand} {...site.footer} />
    </div>
  )
}
