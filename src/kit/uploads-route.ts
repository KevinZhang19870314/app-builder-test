// 锁定文件：请勿修改。上传接口的实现，见 src/kit/uploads.ts 顶部说明。
import { getUser } from './auth'
import { readUpload, saveUpload } from './uploads'

const TYPES: Record<string, string> = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.csv': 'text/csv; charset=utf-8',
}

export async function POST(req: Request) {
  if (!(await getUser())) return Response.json({ error: '请先登录' }, { status: 401 })
  const form = await req.formData()
  const file = form.get('file')
  if (!(file instanceof File)) return Response.json({ error: '没有收到文件' }, { status: 400 })
  try {
    return Response.json(await saveUpload(file))
  }
  catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : '上传失败' }, { status: 400 })
  }
}

export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params
  const buf = await readUpload(name)
  if (!buf) return new Response('Not found', { status: 404 })
  const ext = name.slice(name.lastIndexOf('.'))
  return new Response(new Uint8Array(buf), {
    headers: {
      'Content-Type': TYPES[ext] ?? 'application/octet-stream',
      'Cache-Control': 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      ...(ext === '.svg' ? { 'Content-Security-Policy': "default-src 'none'" } : {}),
    },
  })
}
