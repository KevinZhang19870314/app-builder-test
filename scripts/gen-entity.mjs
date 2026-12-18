// 锁定文件：请勿修改。一条命令生成一个业务对象：数据表 + 增删改查 + 列表页 + 新建/编辑页 + 菜单。
//
// 用法：
//   npm run gen:entity -- <英文复数名> <中文名> <字段> [<字段> ...]
// 字段写法：名字:类型:中文标签[:required]
//   类型：text 短文本 · longtext 长文本 · int 整数 · money 金额 · bool 是否 · date 日期
//         email 邮箱 · phone 电话 · enum(值=标签|值=标签) 选项
// 例：
//   npm run gen:entity -- customers 客户 name:text:客户名称:required email:email:邮箱 \
//     "level:enum(vip=VIP|normal=普通):等级" amount:money:累计成交额 note:longtext:备注
// 生成后运行 npm run db:generate 生成数据库迁移，重启 dev 即生效。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { ROOT } from './lib.mjs'

const [path, label, ...rawFields] = process.argv.slice(2)
const die = msg => { console.error(`gen:entity：${msg}`); process.exit(1) }

if (!path || !label || !rawFields.length) die('用法：npm run gen:entity -- <英文复数名> <中文名> <字段>...（详见脚本顶部说明）')
if (!/^[a-z][a-z0-9-]*$/.test(path)) die(`英文复数名 ${path} 只能用小写字母、数字、连字符，例如 customers、purchase-orders`)

const camel = s => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())
const snake = s => s.replace(/([A-Z])/g, '_$1').replace(/-/g, '_').toLowerCase()
const tableVar = camel(path)
const TYPES = new Set(['text', 'longtext', 'int', 'money', 'bool', 'date', 'email', 'phone'])

const fields = rawFields.map(raw => {
  const m = raw.match(/^([a-z][a-zA-Z0-9]*):(enum\(([^)]*)\)|[a-z]+):([^:]+)(:required)?$/)
  if (!m) die(`字段写法不对：${raw}（应为 名字:类型:中文标签[:required]）`)
  const [, name, typeRaw, enumBody, fieldLabel, req] = m
  if (['id', 'createdAt', 'updatedAt'].includes(name)) die(`字段名 ${name} 是保留字段，会自动生成`)
  const f = { name, label: fieldLabel, type: enumBody !== undefined ? 'enum' : typeRaw }
  if (f.type !== 'enum' && !TYPES.has(f.type)) die(`未知类型 ${f.type}（${raw}）`)
  if (req) f.required = true
  if (f.type === 'enum') {
    f.options = enumBody.split('|').map(p => {
      const [value, l] = p.split('=')
      if (!value || !l) die(`选项写法不对：${p}（应为 值=标签）`)
      return { value: value.trim(), label: l.trim() }
    })
  }
  return f
})

const column = f => {
  const col = snake(f.name)
  const nn = f.required ? '.notNull()' : ''
  switch (f.type) {
    case 'longtext': return `text('${col}')${nn}`
    case 'int': return `integer('${col}')${nn}`
    case 'money': return `numeric('${col}', { precision: 14, scale: 2 })${nn}`
    case 'bool': return `boolean('${col}').notNull().default(false)`
    case 'date': return `date('${col}', { mode: 'string' })${nn}`
    case 'enum': return `varchar('${col}', { length: 50 })${nn}`
    case 'phone': return `varchar('${col}', { length: 50 })${nn}`
    default: return `varchar('${col}', { length: 200 })${nn}`
  }
}

const write = (rel, content, { overwrite = false } = {}) => {
  const abs = join(ROOT, rel)
  if (existsSync(abs) && !overwrite) die(`${rel} 已存在。要重新生成请先删除它`)
  mkdirSync(dirname(abs), { recursive: true })
  writeFileSync(abs, content)
  console.log(`  写入 ${rel}`)
}

// 1. 数据表
const schemaRel = 'src/server/db/schema.ts'
let schema = readFileSync(join(ROOT, schemaRel), 'utf8')
if (new RegExp(`export const ${tableVar}\\b`).test(schema)) die(`${schemaRel} 里已经有 ${tableVar} 表`)
const IMPORT = `import { boolean, date, integer, numeric, pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core'`
schema = schema.replace(/^import \{[^}]*\} from 'drizzle-orm\/pg-core'\n/m, '')
schema = `${IMPORT}\n${schema.replace(/^\n+/, '')}`
schema = `${schema.trimEnd()}\n\n// ${label}（npm run gen:entity 生成）\nexport const ${tableVar} = pgTable('${snake(path)}', {\n  id: serial('id').primaryKey(),\n${fields.map(f => `  ${f.name}: ${column(f)},`).join('\n')}\n  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),\n  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),\n})\n`
writeFileSync(join(ROOT, schemaRel), schema)
console.log(`  更新 ${schemaRel}`)

// 2. 字段描述 + 增删改查
write(`src/server/entities/${path}.ts`, `// ${label}：字段描述与增删改查（npm run gen:entity 生成，可改）。
// 改字段时：先改 src/server/db/schema.ts 里的表，再改这里的 fields，最后 npm run db:generate。
import 'server-only'
import { createCrud } from '@/kit/crud/service'
import type { EntitySpec } from '@/kit/crud/spec'
import { ${tableVar} } from '@/server/db/schema'

export const ${tableVar}Spec: EntitySpec = ${JSON.stringify({ path, label, fields }, null, 2).replace(/"([a-zA-Z]+)":/g, '$1:').replace(/"/g, '\'')}

export const ${tableVar}Crud = createCrud(${tableVar}, ${tableVar}Spec)
`)

// 3. 页面
const base = `src/app/(app)/${path}`
write(`${base}/actions.ts`, `'use server'
// ${label}：表单提交与删除（npm run gen:entity 生成，可改）。
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/kit/auth'
import type { FormState } from '@/kit/crud/entity-form'
import { ${tableVar}Crud as crud } from '@/server/entities/${path}'

export async function createAction(_state: FormState, form: FormData): Promise<FormState> {
  await requireUser()
  const r = await crud.create(form)
  if (!r.ok) return { errors: r.errors }
  revalidatePath('/${path}')
  redirect('/${path}')
}

export async function updateAction(id: number, _state: FormState, form: FormData): Promise<FormState> {
  await requireUser()
  const r = await crud.update(id, form)
  if (!r.ok) return { errors: r.errors }
  revalidatePath('/${path}')
  redirect('/${path}')
}

export async function deleteAction(form: FormData): Promise<void> {
  await requireUser()
  await crud.remove(Number(form.get('id')))
  revalidatePath('/${path}')
}
`)
write(`${base}/page.tsx`, `// ${label}列表（npm run gen:entity 生成，可改）。
import { EntityTable } from '@/kit/crud/entity-table'
import { PageHeader } from '@/kit/shell/page-header'
import { ${tableVar}Crud as crud } from '@/server/entities/${path}'
import { deleteAction } from './actions'

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string, page?: string }> }) {
  const { q = '', page = '1' } = await searchParams
  const data = await crud.list({ q, page: Math.max(1, Number(page) || 1) })
  return (
    <>
      <PageHeader title="${label}" description="管理全部${label}，支持搜索、新建、编辑和删除。" />
      <EntityTable spec={crud.spec} rows={data.rows} total={data.total} page={data.page} pageSize={data.pageSize} q={q} deleteAction={deleteAction} />
    </>
  )
}
`)
write(`${base}/new/page.tsx`, `// 新建${label}（npm run gen:entity 生成，可改）。
import { EntityForm } from '@/kit/crud/entity-form'
import { PageHeader } from '@/kit/shell/page-header'
import { ${tableVar}Crud as crud } from '@/server/entities/${path}'
import { createAction } from '../actions'

export default function Page() {
  return (
    <>
      <PageHeader title="新建${label}" />
      <EntityForm spec={crud.spec} action={createAction} submitLabel="创建" />
    </>
  )
}
`)
write(`${base}/[id]/page.tsx`, `// 编辑${label}（npm run gen:entity 生成，可改）。
import { notFound } from 'next/navigation'
import { EntityForm } from '@/kit/crud/entity-form'
import { PageHeader } from '@/kit/shell/page-header'
import { ${tableVar}Crud as crud } from '@/server/entities/${path}'
import { updateAction } from '../actions'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  const row = Number.isInteger(id) ? await crud.get(id) : null
  if (!row) notFound()
  return (
    <>
      <PageHeader title="编辑${label}" />
      <EntityForm spec={crud.spec} action={updateAction.bind(null, id)} values={row} />
    </>
  )
}
`)

// 4. 菜单
const navRel = 'src/app/(app)/nav.ts'
if (existsSync(join(ROOT, navRel))) {
  let nav = readFileSync(join(ROOT, navRel), 'utf8')
  if (!nav.includes('// @gen:nav')) {
    console.log(`  ${navRel} 里没有 // @gen:nav 标记，请手动加菜单：{ title: '${label}', href: '/${path}', icon: FolderIcon, group: '业务' }`)
  }
  else {
    if (!/\bFolderIcon\b/.test(nav)) nav = nav.replace(/import \{([^}]*)\} from 'lucide-react'/, (_, names) => `import {${names.trimEnd()}, FolderIcon } from 'lucide-react'`)
    nav = nav.replace(/^(\s*)\/\/ @gen:nav/m, `$1{ title: '${label}', href: '/${path}', icon: FolderIcon, group: '业务' },\n$1// @gen:nav`)
    writeFileSync(join(ROOT, navRel), nav)
    console.log(`  更新 ${navRel}（图标默认 FolderIcon，可换成更贴切的 lucide 图标）`)
  }
}

console.log(`\n已生成「${label}」。下一步：npm run db:generate 生成迁移，然后重启 npm run dev。`)
