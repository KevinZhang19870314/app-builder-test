// 会员自助页面的外壳（不需要登录）：品牌头 + 居中卡片，手机上也好用。
import { site } from '@/data/site'

export function RenewShell({ children, footer }: { children: React.ReactNode, footer?: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground">{site.brand.name.slice(0, 1)}</span>
          <span className="text-lg font-semibold">{site.brand.name}</span>
        </div>
        {children}
        {footer && <div className="mt-4 text-center text-xs text-muted-foreground">{footer}</div>}
      </div>
    </main>
  )
}
