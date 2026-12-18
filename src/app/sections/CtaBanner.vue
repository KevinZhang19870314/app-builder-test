<script setup lang="ts">
import { ArrowRightIcon } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { site } from '../data/site'
</script>

<template>
  <section class="mx-auto max-w-6xl px-6 py-24">
    <div class="rounded-3xl bg-primary px-8 py-16 text-center text-primary-foreground sm:px-16">
      <h2 class="text-3xl font-semibold sm:text-4xl">{{ site.cta.title }}</h2>
      <p class="mx-auto mt-4 max-w-xl text-base opacity-90 sm:text-lg">{{ site.cta.subtitle }}</p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <Button size="lg" variant="secondary" class="h-11 px-5 text-base">
          {{ site.cta.primaryCta }}
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
        <Button size="lg" variant="ghost" class="h-11 px-5 text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
          {{ site.cta.secondaryCta }}
        </Button>
      </div>
    </div>
  </section>
</template>
