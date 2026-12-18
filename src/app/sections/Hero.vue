<script setup lang="ts">
import { ArrowRightIcon, TrendingUpIcon } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { site } from '../data/site'

const max = Math.max(...site.heroPanel.bars)
</script>

<template>
  <section class="relative overflow-hidden">
    <div class="absolute inset-x-0 top-0 -z-10 h-96 bg-gradient-to-b from-accent/70 to-transparent" />

    <div class="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-28">
      <div>
        <Badge variant="secondary" class="mb-6">{{ site.hero.badge }}</Badge>
        <h1 class="text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
          {{ site.hero.title }}<br>
          <span class="text-primary">{{ site.hero.highlight }}</span>
        </h1>
        <p class="mt-6 max-w-xl text-lg text-muted-foreground">
          {{ site.hero.subtitle }}
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <Button size="lg" class="h-11 px-5 text-base">
            {{ site.hero.primaryCta }}
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
          <Button size="lg" variant="outline" class="h-11 px-5 text-base">
            {{ site.hero.secondaryCta }}
          </Button>
        </div>
        <p class="mt-4 text-sm text-muted-foreground">
          {{ site.hero.note }}
        </p>
      </div>

      <!-- 产品示意面板：纯组件拼出来，不依赖图片 -->
      <Card class="shadow-xl">
        <CardHeader>
          <CardTitle class="text-sm font-medium text-muted-foreground">{{ site.heroPanel.title }}</CardTitle>
          <div class="flex items-baseline gap-3">
            <span class="text-3xl font-semibold text-foreground">{{ site.heroPanel.amount }}</span>
            <span class="inline-flex items-center gap-1 text-sm font-medium text-chart-2">
              <TrendingUpIcon class="size-4" />{{ site.heroPanel.change }}
            </span>
          </div>
        </CardHeader>
        <CardContent class="space-y-6">
          <div class="flex h-36 items-end gap-2">
            <div
              v-for="(v, i) in site.heroPanel.bars"
              :key="i"
              class="flex-1 rounded-t-md bg-primary/80"
              :style="{ height: `${Math.round((v / max) * 100)}%` }"
            />
          </div>
          <div class="divide-y divide-border rounded-lg border border-border">
            <div v-for="row in site.heroPanel.rows" :key="row.label" class="flex items-center justify-between px-4 py-3">
              <span class="text-sm text-muted-foreground">{{ row.label }}</span>
              <span class="text-sm font-medium text-foreground">{{ row.value }}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </section>
</template>
