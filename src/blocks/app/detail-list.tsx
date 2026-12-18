// 积木：详情信息（两列「标签：值」）。
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function DetailList({ title, items }: { title?: string, items: { label: string, value: React.ReactNode }[] }) {
  return (
    <Card>
      {title && <CardHeader><CardTitle>{title}</CardTitle></CardHeader>}
      <CardContent>
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {items.map(it => (
            <div key={it.label} className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">{it.label}</dt>
              <dd className="text-sm">{it.value ?? '—'}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}
