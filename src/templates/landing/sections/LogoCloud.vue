<script setup lang="ts">
import { site } from '../data/site'
</script>

<template>
  <section class="border-y border-border bg-muted/40">
    <div class="mx-auto max-w-6xl px-6 py-10">
      <p class="text-center text-sm text-muted-foreground">
        已有 {{ site.stats[0]?.value }} 家企业在使用
      </p>
      <div class="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
        <div
          v-for="name in site.logos"
          :key="name"
          class="text-center text-base font-semibold text-muted-foreground/80"
        >
          {{ name }}
        </div>
      </div>
    </div>
  </section>
</template>
