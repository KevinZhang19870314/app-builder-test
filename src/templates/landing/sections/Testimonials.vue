<script setup lang="ts">
import { StarIcon } from '@lucide/vue'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import SectionHeading from '../components/SectionHeading.vue'
import { site } from '../data/site'
</script>

<template>
  <section class="mx-auto max-w-6xl px-6 py-24">
    <SectionHeading :eyebrow="site.testimonials.eyebrow" :title="site.testimonials.title" />
    <div class="mt-14 grid gap-6 md:grid-cols-3">
      <Card v-for="t in site.testimonials.items" :key="t.name">
        <CardContent class="flex h-full flex-col gap-6">
          <div class="flex gap-1 text-chart-3">
            <StarIcon v-for="n in 5" :key="n" class="size-4 fill-current" />
          </div>
          <p class="flex-1 text-base leading-relaxed text-foreground">“{{ t.quote }}”</p>
          <div class="flex items-center gap-3">
            <Avatar size="lg">
              <AvatarFallback>{{ t.name.slice(0, 1) }}</AvatarFallback>
            </Avatar>
            <div>
              <p class="text-sm font-medium text-foreground">{{ t.name }}</p>
              <p class="text-sm text-muted-foreground">{{ t.role }}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </section>
</template>
