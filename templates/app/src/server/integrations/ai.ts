// AI 大模型集成（可改）。配了 AI_API_KEY 走真实模型（OpenAI 兼容接口），没配走模拟回复。
import 'server-only'
import { env } from '@/kit/env'
import { defineIntegration } from '@/kit/integration'

export type ChatMessage = { role: 'system' | 'user' | 'assistant', content: string }
export type Ai = { stream(messages: ChatMessage[]): ReadableStream<Uint8Array> }

const SYSTEM = '你是云桥 CRM 的业务助手，用简体中文简洁回答销售和客服相关的问题。'

function openAiCompatible(apiKey: string, baseUrl: string, model: string): Ai {
  return {
    stream(messages) {
      const encoder = new TextEncoder()
      return new ReadableStream({
        async start(controller) {
          const res = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({ model, stream: true, messages: [{ role: 'system', content: SYSTEM }, ...messages] }),
          })
          if (!res.ok || !res.body) {
            controller.enqueue(encoder.encode(`模型接口返回错误（HTTP ${res.status}）`))
            controller.close()
            return
          }
          const reader = res.body.getReader()
          const decoder = new TextDecoder()
          let buf = ''
          for (;;) {
            const { done, value } = await reader.read()
            if (done) break
            buf += decoder.decode(value, { stream: true })
            const lines = buf.split('\n')
            buf = lines.pop() ?? ''
            for (const line of lines) {
              const data = line.replace(/^data:\s*/, '').trim()
              if (!data || data === '[DONE]' || !line.startsWith('data:')) continue
              try {
                const delta = JSON.parse(data).choices?.[0]?.delta?.content
                if (delta) controller.enqueue(encoder.encode(delta))
              }
              catch { /* 忽略不完整的行 */ }
            }
          }
          controller.close()
        },
      })
    },
  }
}

const mockAi: Ai = {
  stream(messages) {
    const last = messages.filter(m => m.role === 'user').at(-1)?.content ?? ''
    const reply = `（模拟回复：还没配置 AI_API_KEY）\n\n你问的是「${last.slice(0, 60)}」。配置好模型凭证后，这里会由真实大模型回答。可以先在「集成状态」页面查看需要哪些变量。`
    const encoder = new TextEncoder()
    return new ReadableStream({
      async start(controller) {
        for (const ch of reply) {
          controller.enqueue(encoder.encode(ch))
          await new Promise(r => setTimeout(r, 15))
        }
        controller.close()
      },
    })
  },
}

export const ai = defineIntegration<Ai>({
  id: 'ai',
  label: 'AI 大模型',
  env: ['AI_API_KEY'],
  real: () => openAiCompatible(env('AI_API_KEY')!, env('AI_BASE_URL') ?? 'https://api.openai.com/v1', env('AI_MODEL') ?? 'gpt-4o-mini'),
  mock: () => mockAi,
})
