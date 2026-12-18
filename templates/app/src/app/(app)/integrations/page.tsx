// 集成状态：哪些功能已经接上真实服务，哪些还在用模拟实现、缺哪个变量。
import { CheckCircle2Icon, CircleDashedIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { dbMode } from '@/kit/db'
import { envDescription } from '@/kit/env'
import { integrationStatus } from '@/kit/integration'
import { PageHeader } from '@/kit/shell/page-header'
import '@/server/integrations'

export const dynamic = 'force-dynamic'

export default function IntegrationsPage() {
  const list = integrationStatus()
  const external = dbMode() === 'external'
  return (
    <>
      <PageHeader title="集成状态" description="在 Loopool 的「凭据管理」里配好变量后，对应功能会自动切换为真实服务。" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>数据库</CardTitle>
              <Badge variant={external ? 'default' : 'secondary'}>{external ? '外部数据库' : '内置 PostgreSQL 18'}</Badge>
            </div>
            <CardDescription>{external ? '正在使用 DATABASE_URL 指向的数据库。' : '没有配置 DATABASE_URL，使用容器内置的数据库。'}</CardDescription>
          </CardHeader>
        </Card>
        {list.map(i => (
          <Card key={i.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {i.mode === 'real' ? <CheckCircle2Icon className="size-4 text-chart-2" /> : <CircleDashedIcon className="size-4 text-muted-foreground" />}
                  {i.label}
                </CardTitle>
                <Badge variant={i.mode === 'real' ? 'default' : 'secondary'}>{i.mode === 'real' ? '真实服务' : '模拟实现'}</Badge>
              </div>
              <CardDescription>{i.mode === 'real' ? '凭证已配置。' : '配置下面的变量后自动切换为真实服务：'}</CardDescription>
            </CardHeader>
            {i.missing.length > 0 && (
              <CardContent className="flex flex-col gap-2">
                {i.missing.map(n => (
                  <div key={n} className="rounded-md bg-muted px-3 py-2">
                    <code className="text-xs font-medium">{n}</code>
                    <p className="mt-0.5 text-xs text-muted-foreground">{envDescription(n)}</p>
                  </div>
                ))}
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </>
  )
}
