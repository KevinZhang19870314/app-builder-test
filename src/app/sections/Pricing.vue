<script setup lang="ts">
import { CheckIcon } from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import SectionHeading from '../components/SectionHeading.vue'
import { site } from '../data/site'
</script>

<template>
  <section id="pricing" class="scroll-mt-20 bg-muted/40">
    <div class="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading
        :eyebrow="site.pricing.eyebrow"
        :title="site.pricing.title"
        :subtitle="site.pricing.subtitle"
      />
      <div class="mt-14 grid gap-6 lg:grid-cols-3">
        <Card
          v-for="plan in site.pricing.plans"
          :key="plan.name"
          :class="plan.highlighted ? 'shadow-xl ring-2 ring-primary' : ''"
        >
          <CardHeader class="gap-2">
            <div class="flex items-center justify-between">
              <CardTitle class="text-base">{{ plan.name }}</CardTitle>
              <Badge v-if="plan.highlighted">最受欢迎</Badge>
            </div>
            <CardDescription>{{ plan.description }}</CardDescription>
            <p class="mt-4 flex items-baseline gap-1">
              <span v-if="plan.unit" class="text-base text-muted-foreground">¥</span>
              <span class="text-4xl font-semibold text-foreground">{{ plan.price }}</span>
              <span class="text-sm text-muted-foreground">{{ plan.unit }}</span>
            </p>
          </CardHeader>
          <CardContent class="flex-1">
            <ul class="space-y-3">
              <li v-for="f in plan.features" :key="f" class="flex items-start gap-2 text-sm text-foreground">
                <CheckIcon class="mt-0.5 size-4 shrink-0 text-primary" />
                {{ f }}
              </li>
            </ul>
          </CardContent>
          <CardFooter class="border-t border-border p-4">
            <Button size="lg" class="w-full" :variant="plan.highlighted ? 'default' : 'outline'">
              {{ plan.cta }}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  </section>
</template>
