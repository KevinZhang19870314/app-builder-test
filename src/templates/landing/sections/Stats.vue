<script setup lang="ts">
import { site } from '../data/site'
</script>

<template>
  <section class="mx-auto max-w-6xl px-6 py-20">
    <dl class="grid grid-cols-2 gap-8 rounded-2xl border border-border p-8 text-center lg:grid-cols-4">
      <div v-for="stat in site.stats" :key="stat.label">
        <dt class="text-sm text-muted-foreground">{{ stat.label }}</dt>
        <dd class="mt-2 text-3xl font-semibold text-foreground">{{ stat.value }}</dd>
      </div>
    </dl>
  </section>
</template>
