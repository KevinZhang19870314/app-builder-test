<script setup lang="ts">
import SectionHeading from '../components/SectionHeading.vue'
import { site } from '../data/site'
</script>

<template>
  <section id="steps" class="scroll-mt-20 bg-muted/40">
    <div class="mx-auto max-w-6xl px-6 py-24">
      <SectionHeading :eyebrow="site.steps.eyebrow" :title="site.steps.title" />
      <ol class="mt-14 grid gap-10 md:grid-cols-3">
        <li v-for="(step, i) in site.steps.items" :key="step.title" class="relative">
          <span class="flex size-10 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground">
            {{ i + 1 }}
          </span>
          <h3 class="mt-5 text-lg font-semibold text-foreground">{{ step.title }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-muted-foreground">{{ step.description }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>
