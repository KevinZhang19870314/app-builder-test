'use client'
// 积木：看板（拖动卡片换列）。onMove 传一个 Server Action 即可把状态写回数据库：
//   <Kanban columns={[{ id: 'todo', title: '待处理' }, …]} cards={cards} onMove={moveAction} />
//   moveAction(cardId, toColumnId) 在服务端更新那一行的状态字段。
import { useOptimistic, useTransition } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

export type KanbanCard = { id: number, column: string, title: string, meta?: string, tag?: string }

export function Kanban({ columns, cards, onMove }: {
  columns: { id: string, title: string }[]
  cards: KanbanCard[]
  onMove?: (id: number, column: string) => Promise<void>
}) {
  const [, start] = useTransition()
  const [items, move] = useOptimistic(cards, (state, m: { id: number, column: string }) =>
    state.map(c => (c.id === m.id ? { ...c, column: m.column } : c)))
  const drop = (column: string) => (e: React.DragEvent) => {
    e.preventDefault()
    const id = Number(e.dataTransfer.getData('text/plain'))
    if (!id) return
    start(async () => {
      move({ id, column })
      await onMove?.(id, column)
    })
  }
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {columns.map(col => {
        const list = items.filter(c => c.column === col.id)
        return (
          <div key={col.id} onDragOver={e => e.preventDefault()} onDrop={drop(col.id)} className="flex min-h-48 flex-col gap-3 rounded-xl bg-muted/50 p-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-sm font-medium">{col.title}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{list.length}</span>
            </div>
            {list.map(card => (
              <Card key={card.id} size="sm" draggable onDragStart={e => e.dataTransfer.setData('text/plain', String(card.id))} className="cursor-grab active:cursor-grabbing">
                <CardContent className="flex flex-col gap-2">
                  <p className="text-sm font-medium">{card.title}</p>
                  {(card.meta || card.tag) && (
                    <div className="flex items-center justify-between gap-2">
                      {card.meta && <span className="text-xs text-muted-foreground">{card.meta}</span>}
                      {card.tag && <Badge variant="secondary">{card.tag}</Badge>}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )
      })}
    </div>
  )
}
