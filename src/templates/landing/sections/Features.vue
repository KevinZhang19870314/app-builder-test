<script setup lang="ts">
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import SectionHeading from '../components/SectionHeading.vue'
import { site } from '../data/site'
import { icons } from '../icons'
</script>

<template>
  <section id="features" class="mx-auto max-w-6xl scroll-mt-20 px-6 py-24">
    <SectionHeading
      :eyebrow="site.features.eyebrow"
      :title="site.features.title"
      :subtitle="site.features.subtitle"
    />
    <div class="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <Card v-for="item in site.features.items" :key="item.title" class="transition-shadow hover:shadow-md">
        <CardHeader class="gap-3">
          <span class="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <component :is="icons[item.icon]" class="size-5" />
          </span>
          <CardTitle class="text-base">{{ item.title }}</CardTitle>
        </CardHeader>
        <CardContent>
          <CardDescription class="text-sm leading-relaxed">{{ item.description }}</CardDescription>
        </CardContent>
      </Card>
    </div>
  </section>
</template>
