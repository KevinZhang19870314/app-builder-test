<script setup lang="ts">
import { Separator } from '@/components/ui/separator'
import { site } from '../data/site'
</script>

<template>
  <footer class="border-t border-border">
    <div class="mx-auto max-w-6xl px-6 py-14">
      <div class="grid gap-10 md:grid-cols-4">
        <div>
          <p class="text-base font-semibold text-foreground">{{ site.brand.name }}</p>
          <p class="mt-2 text-sm text-muted-foreground">{{ site.brand.tagline }}</p>
        </div>
        <div v-for="col in site.footer.columns" :key="col.title">
          <p class="text-sm font-semibold text-foreground">{{ col.title }}</p>
          <ul class="mt-4 space-y-3">
            <li v-for="link in col.links" :key="link">
              <a href="#" class="text-sm text-muted-foreground transition-colors hover:text-foreground">{{ link }}</a>
            </li>
          </ul>
        </div>
      </div>
      <Separator class="my-10" />
      <div class="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <span>{{ site.footer.copyright }}</span>
        <span>{{ site.footer.note }}</span>
      </div>
    </div>
  </footer>
</template>
