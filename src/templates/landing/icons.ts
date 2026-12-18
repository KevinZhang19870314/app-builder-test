// 页面可用的图标（可改）。
//
// 要新增图标：从 '@lucide/vue' 引入，并在下面的 icons 里登记一个短名，
// 然后在 data/site.ts 里用这个短名。图标列表见 https://lucide.dev/icons

import type { Component } from 'vue'
import {
  ClockIcon,
  GlobeIcon,
  LayersIcon,
  ShieldCheckIcon,
  SparklesIcon,
  WalletIcon,
  ZapIcon,
} from '@lucide/vue'

export const icons = {
  clock: ClockIcon,
  globe: GlobeIcon,
  layers: LayersIcon,
  shield: ShieldCheckIcon,
  sparkles: SparklesIcon,
  wallet: WalletIcon,
  zap: ZapIcon,
} satisfies Record<string, Component>

export type IconName = keyof typeof icons
