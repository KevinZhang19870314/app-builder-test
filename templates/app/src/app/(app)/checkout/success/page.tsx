import Link from 'next/link'
import { CircleCheckIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string, mock?: string }> }) {
  const { session_id: sessionId, mock } = await searchParams
  return (
    <div className="flex justify-center pt-10">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center gap-4 py-6 text-center">
          <CircleCheckIcon className="size-12 text-chart-2" />
          <h1 className="text-xl font-semibold">支付成功</h1>
          <p className="text-sm text-muted-foreground">{mock ? '这是一笔模拟支付，没有产生真实扣款。' : '款项已由支付服务商确认。'}</p>
          {sessionId && <p className="text-xs break-all text-muted-foreground">支付单号：{sessionId}</p>}
          <Button asChild><Link href="/dashboard">返回概览</Link></Button>
        </CardContent>
      </Card>
    </div>
  )
}
