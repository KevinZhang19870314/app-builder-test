// 锁定文件：请勿修改。guard / manifest / new 三个脚本共用的路径规则。
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = fileURLToPath(new URL('..', import.meta.url))

// 用户（以及替用户改页面的助手）只能改这两处，其余都是锁定文件。
export const EDITABLE = [
  /^src\/app\//,
  /^src\/theme\/tokens\.css$/,
  /^public\//,
]

// 不参与锁定校验的路径：依赖、构建产物、git、本地缓存、使用说明。
const IGNORED = [
  /^node_modules\//,
  /^dist\//,
  /^\.git\//,
  /^\.demo-kit\/manifest\.json$/,
  /^package-lock\.json$/,
  /^README\.md$/,
  /^\.vscode\//,
  /^\.cf\.log$/,
  /\.tsbuildinfo$/,
  /(^|\/)\.DS_Store$/,
]

export function toPosix(p) {
  return p.split(sep).join('/')
}

export function walk(dir = ROOT) {
  const out = []
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name)
    const rel = toPosix(relative(ROOT, abs))
    if (IGNORED.some(r => r.test(rel) || r.test(`${rel}/`))) continue
    if (statSync(abs).isDirectory()) out.push(...walk(abs))
    else out.push(rel)
  }
  return out
}

export const isEditable = rel => EDITABLE.some(r => r.test(rel))

export function lockedFiles() {
  return walk().filter(rel => !isEditable(rel)).sort()
}

// 先把 CRLF 统一成 LF 再算哈希：同一份文件在 Windows 与 Linux 检出时换行不同，
// 不归一会让清单在一边绿、另一边红。同理去掉 UTF-8 BOM（部分 Windows 编辑器会自动加）。
export function hashFile(rel) {
  const buf = readFileSync(join(ROOT, rel))
  const text = buf.includes(0) ? buf : Buffer.from(buf.toString('utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n'))
  return createHash('sha256').update(text).digest('hex')
}
