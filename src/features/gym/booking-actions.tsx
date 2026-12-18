'use client'
// 预约行上的「签到」「取消」按钮。服务端动作由页面通过 props 传进来，结果用 toast 提示。
import { useTransition } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

type Result = { ok: boolean, message: string }

export function BookingActions({ id, status, checkIn, cancel }: {
  id: number
  status: string
  checkIn: (id: number) => Promise<Result>
  cancel: (id: number) => Promise<Result>
}) {
  const [pending, start] = useTransition()
  if (status !== 'booked') return <span className="text-xs text-muted-foreground">—</span>
  const run = (fn: (id: number) => Promise<Result>) => start(async () => {
    const r = await fn(id)
    if (r.ok) toast.success(r.message)
    else toast.error(r.message)
  })
  return (
    <div className="flex justify-end gap-1">
      <Button size="sm" variant="outline" disabled={pending} onClick={() => run(checkIn)}>签到</Button>
      <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(cancel)}>取消</Button>
    </div>
  )
}
