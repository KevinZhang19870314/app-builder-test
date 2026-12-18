<script setup lang="ts">
defineProps<{
  eyebrow?: string
  title: string
  subtitle?: string
  align?: 'center' | 'left'
}>()
</script>

<template>
  <div class="max-w-2xl" :class="align === 'left' ? '' : 'mx-auto text-center'">
    <p v-if="eyebrow" class="text-sm font-semibold text-primary">
      {{ eyebrow }}
    </p>
    <h2 class="mt-2 text-3xl font-semibold text-foreground sm:text-4xl">
      {{ title }}
    </h2>
    <p v-if="subtitle" class="mt-4 text-base text-muted-foreground sm:text-lg">
      {{ subtitle }}
    </p>
  </div>
</template>
