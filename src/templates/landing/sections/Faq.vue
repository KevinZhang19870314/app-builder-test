<script setup lang="ts">
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import SectionHeading from '../components/SectionHeading.vue'
import { site } from '../data/site'
</script>

<template>
  <section id="faq" class="scroll-mt-20 bg-muted/40">
    <div class="mx-auto max-w-3xl px-6 py-24">
      <SectionHeading :eyebrow="site.faq.eyebrow" :title="site.faq.title" />
      <Accordion type="single" collapsible class="mt-12 rounded-xl border border-border bg-background px-6">
        <AccordionItem v-for="(item, i) in site.faq.items" :key="item.question" :value="`q${i}`">
          <AccordionTrigger class="py-5 text-base">{{ item.question }}</AccordionTrigger>
          <AccordionContent class="pb-5 text-sm leading-relaxed text-muted-foreground">
            {{ item.answer }}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  </section>
</template>
