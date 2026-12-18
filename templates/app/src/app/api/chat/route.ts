// AI 对话接口：POST { messages } → 纯文本流。登录后才能用。
import { z } from 'zod'
import { getUser } from '@/kit/auth'
import { ai } from '@/server/integrations'

const Body = z.object({
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(8000) })).min(1).max(50),
})

export async function POST(req: Request) {
  if (!(await getUser())) return new Response('请先登录', { status: 401 })
  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return new Response('参数不对', { status: 400 })
  return new Response(ai().stream(parsed.data.messages), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}
