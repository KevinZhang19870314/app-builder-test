// 积木：时间线（操作记录、物流进度、审批流转）。
export type TimelineItem = { title: string, time: string, description?: string, active?: boolean }

export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="relative ml-2 border-l">
      {items.map((it, i) => (
        <li key={i} className="mb-6 ml-6 last:mb-0">
          <span className={`absolute -left-1.5 mt-1.5 size-3 rounded-full border-2 border-background ${it.active ? 'bg-primary' : 'bg-muted-foreground/40'}`} />
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
            <p className="text-sm font-medium">{it.title}</p>
            <time className="text-xs text-muted-foreground tabular-nums">{it.time}</time>
          </div>
          {it.description && <p className="mt-1 text-sm text-muted-foreground">{it.description}</p>}
        </li>
      ))}
    </ol>
  )
}
