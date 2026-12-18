<script setup lang="ts">
// 页面骨架：决定有哪些区块、按什么顺序出现（可改）。
// 删掉或调整某一行即可去掉或挪动区块；区块内容在 data/site.ts 里改。
import CtaBanner from './sections/CtaBanner.vue'
import Faq from './sections/Faq.vue'
import Features from './sections/Features.vue'
import Hero from './sections/Hero.vue'
import LogoCloud from './sections/LogoCloud.vue'
import Pricing from './sections/Pricing.vue'
import SiteFooter from './sections/SiteFooter.vue'
import SiteHeader from './sections/SiteHeader.vue'
import Stats from './sections/Stats.vue'
import Steps from './sections/Steps.vue'
import Testimonials from './sections/Testimonials.vue'
import { site } from './data/site'

// 浏览器标签页上显示的标题。
document.title = `${site.brand.name} · ${site.brand.tagline}`
</script>

<template>
  <div class="min-h-screen">
    <SiteHeader />
    <main>
      <Hero />
      <LogoCloud />
      <Features />
      <Steps />
      <Stats />
      <Pricing />
      <Testimonials />
      <Faq />
      <CtaBanner />
    </main>
    <SiteFooter />
  </div>
</template>
