// 锁定文件：请勿修改。Next.js 在服务启动时调用 register()。
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { bootstrap } = await import('./kit/bootstrap')
    await bootstrap()
  }
}
