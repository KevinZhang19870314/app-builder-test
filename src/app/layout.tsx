// 根布局（可改标题等元信息）。
import type { Metadata } from 'next'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { site } from '@/data/site'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: `${site.brand.name} · ${site.brand.tagline}`,
  description: site.brand.description,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" data-scroll-behavior="smooth">
      <body>
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster richColors />
      </body>
    </html>
  )
}
