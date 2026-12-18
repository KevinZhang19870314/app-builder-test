'use client'
// 积木：AI 对话框（流式输出）。后端接口默认 /api/chat，接收 { messages }，返回纯文本流。
// 接口写法见 src/server/integrations/ai.ts：配了 AI_API_KEY 走真实模型，没配走模拟回复。
import { useRef, useState } from 'react'
import { SendIcon, SparklesIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'

type Msg = { role: 'user' | 'assistant', content: string }

export function AiChat({ title = 'AI 助手', endpoint = '/api/chat', greeting, suggestions = [] }: {
  title?: string
  endpoint?: string
  greeting?: string
  suggestions?: string[]
}) {
  const [messages, setMessages] = useState<Msg[]>(greeting ? [{ role: 'assistant', content: greeting }] : [])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)

  async function send(text: string) {
    const content = text.trim()
    if (!content || busy) return
    const next: Msg[] = [...messages, { role: 'user', content }]
    setMessages([...next, { role: 'assistant', content: '' }])
    setInput('')
    setBusy(true)
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next }) })
      if (!res.ok || !res.body) throw new Error(await res.text())
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let acc = ''
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        acc += decoder.decode(value, { stream: true })
        setMessages([...next, { role: 'assistant', content: acc }])
        bottom.current?.scrollIntoView({ block: 'end' })
      }
    }
    catch (err) {
      setMessages([...next, { role: 'assistant', content: `出错了：${err instanceof Error ? err.message : '请稍后再试'}` }])
    }
    finally {
      setBusy(false)
    }
  }

  return (
    <Card className="flex h-150 max-h-screen flex-col">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2"><SparklesIcon className="size-4 text-primary" />{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto">
        <div className="flex flex-col gap-4">
          {!messages.some(m => m.role === 'user') && suggestions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {suggestions.map(s => <Button key={s} variant="outline" size="sm" onClick={() => send(s)}>{s}</Button>)}
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
              <div className={`max-w-xl rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                {m.content || (busy && i === messages.length - 1 ? '思考中…' : '')}
              </div>
            </div>
          ))}
          <div ref={bottom} />
        </div>
      </CardContent>
      <CardFooter className="border-t">
        <form className="flex w-full items-end gap-2" onSubmit={e => { e.preventDefault(); send(input) }}>
          <Textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(input) } }}
            placeholder="输入问题，Enter 发送，Shift+Enter 换行"
            rows={1}
            className="min-h-10 resize-none"
          />
          <Button type="submit" size="icon" disabled={busy || !input.trim()} aria-label="发送"><SendIcon /></Button>
        </form>
      </CardFooter>
    </Card>
  )
}
