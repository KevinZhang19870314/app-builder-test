'use client'
// 跳转后的一次性提示（比如「预约成功」）：显示 toast 后把网址上的参数去掉，刷新页面不会重复弹。
import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { toast } from 'sonner'

export function Flash({ message }: { message?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  useEffect(() => {
    if (!message) return
    toast.success(message)
    router.replace(pathname, { scroll: false })
  }, [message, pathname, router])
  return null
}
