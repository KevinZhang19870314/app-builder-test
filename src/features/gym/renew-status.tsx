'use client'
// 支付页上的状态轮询：每 2 秒查一次订单，支付成功或关闭后刷新页面。
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export function RenewStatusPoller({ orderNo }: { orderNo: string }) {
  const router = useRouter()
  useEffect(() => {
    let stopped = false
    const tick = async () => {
      try {
        const res = await fetch(`/api/renewals/${orderNo}`, { cache: 'no-store' })
        const data = await res.json() as { status?: string }
        if (!stopped && data.status && data.status !== 'pending') { stopped = true; router.refresh(); return }
      }
      catch { /* 网络抖动，下一轮再查 */ }
      if (!stopped) timer = setTimeout(tick, 2000)
    }
    let timer = setTimeout(tick, 2000)
    return () => { stopped = true; clearTimeout(timer) }
  }, [orderNo, router])
  return null
}
