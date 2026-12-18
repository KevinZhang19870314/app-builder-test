// 工单看板：拖动卡片即改状态，写回数据库。
import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { Kanban } from '@/blocks/app/kanban'
import { requireUser } from '@/kit/auth'
import { db } from '@/kit/db'
import { PageHeader } from '@/kit/shell/page-header'
import { tickets } from '@/server/db/schema'
import { ticketsSpec } from '@/server/entities/tickets'

async function moveAction(id: number, column: string) {
  'use server'
  await requireUser()
  const allowed = ticketsSpec.fields.find(f => f.name === 'status')?.options?.map(o => o.value) ?? []
  if (!allowed.includes(column)) return
  await (await db()).update(tickets).set({ status: column, updatedAt: new Date() }).where(eq(tickets.id, id))
  revalidatePath('/board')
}

export default async function BoardPage() {
  const rows = await (await db()).select().from(tickets)
  const statusField = ticketsSpec.fields.find(f => f.name === 'status')
  const priority = Object.fromEntries(ticketsSpec.fields.find(f => f.name === 'priority')?.options?.map(o => [o.value, o.label]) ?? [])
  return (
    <>
      <PageHeader title="工单看板" description="拖动卡片到其它列即可更新工单状态。" />
      <Kanban
        columns={statusField?.options?.map(o => ({ id: o.value, title: o.label })) ?? []}
        cards={rows.map(r => ({ id: r.id, column: r.status, title: r.title, meta: [r.customer, r.assignee].filter(Boolean).join(' · '), tag: `${priority[r.priority] ?? r.priority}优先级` }))}
        onMove={moveAction}
      />
    </>
  )
}
