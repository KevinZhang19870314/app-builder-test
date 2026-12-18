// 锁定文件：请勿修改。文件上传的存取（存在本地磁盘：容器里是 /data/uploads，本地开发是 .demo-kit/uploads）。
//
// 开启上传：新建 src/app/api/uploads/route.ts，内容一行：
//   export { POST } from '@/kit/uploads-route'
// 读取文件：新建 src/app/api/uploads/[name]/route.ts，内容一行：
//   export { GET } from '@/kit/uploads-route'
// 要换成对象存储（S3/OSS）时，在 src/server/integrations/ 里按 defineIntegration 写一个真实实现。
import 'server-only'
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024

export function uploadDir(): string {
  return process.env.KIT_UPLOAD_DIR || join(process.cwd(), '.demo-kit/uploads')
}

export async function saveUpload(file: File): Promise<{ name: string, url: string, size: number }> {
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('文件不能超过 10 MB')
  const ext = extname(file.name).toLowerCase().replace(/[^.a-z0-9]/g, '').slice(0, 10)
  const name = `${randomUUID()}${ext}`
  await mkdir(uploadDir(), { recursive: true })
  await writeFile(join(uploadDir(), name), Buffer.from(await file.arrayBuffer()))
  return { name, url: `/api/uploads/${name}`, size: file.size }
}

export async function readUpload(name: string): Promise<Buffer | null> {
  if (!/^[0-9a-f-]{36}(\.[a-z0-9]{1,9})?$/.test(name)) return null
  const path = join(uploadDir(), name)
  try {
    await stat(path)
    return await readFile(path)
  }
  catch {
    return null
  }
}
