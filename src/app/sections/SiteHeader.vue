<script setup lang="ts">
import { MenuIcon } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { site } from '../data/site'
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
      <a href="#" class="flex items-center gap-2">
        <span class="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
          {{ site.brand.name.slice(0, 1) }}
        </span>
        <span class="text-base font-semibold text-foreground">{{ site.brand.name }}</span>
        <span class="hidden text-sm text-muted-foreground sm:inline">· {{ site.brand.tagline }}</span>
      </a>

      <nav class="hidden items-center gap-8 md:flex">
        <a
          v-for="item in site.nav"
          :key="item.href"
          :href="item.href"
          class="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {{ item.label }}
        </a>
      </nav>

      <div class="hidden items-center gap-2 md:flex">
        <Button variant="ghost" size="lg">登录</Button>
        <Button size="lg">{{ site.hero.primaryCta }}</Button>
      </div>

      <Sheet>
        <SheetTrigger as-child>
          <Button variant="ghost" size="icon" class="md:hidden">
            <MenuIcon />
            <span class="sr-only">打开菜单</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="right" class="px-6 pt-12">
          <SheetTitle>{{ site.brand.name }}</SheetTitle>
          <nav class="flex flex-col gap-4">
            <a v-for="item in site.nav" :key="item.href" :href="item.href" class="text-base text-foreground">
              {{ item.label }}
            </a>
          </nav>
          <Button size="lg" class="mt-4">{{ site.hero.primaryCta }}</Button>
        </SheetContent>
      </Sheet>
    </div>
  </header>
</template>
