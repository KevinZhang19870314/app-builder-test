import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getUser } from '@/kit/auth'
import { site } from '@/data/site'
import { signInAction } from './actions'
import { LoginForm } from './login-form'

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  if (await getUser()) redirect('/dashboard')
  const { denied } = await searchParams
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 p-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground">{site.brand.name.slice(0, 1)}</span>
          <span className="text-lg font-semibold">{site.brand.name}</span>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>登录</CardTitle>
            <CardDescription>{denied ? '当前账号没有权限访问该页面，请换一个账号' : `欢迎使用${site.brand.tagline}`}</CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm action={signInAction} defaultEmail={site.demoAccounts[0]?.email} />
          </CardContent>
        </Card>
        <div className="mt-4 rounded-lg border bg-background p-4 text-xs text-muted-foreground">
          <p className="mb-2 font-medium text-foreground">演示账号</p>
          {site.demoAccounts.map(a => (
            <p key={a.email} className="tabular-nums">{a.role}：{a.email} / {a.password}</p>
          ))}
        </div>
      </div>
    </main>
  )
}
