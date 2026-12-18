// 锁定文件：请勿修改。按字段描述生成增删改查与校验。
//
//   export const customers = createCrud(customersTable, customerSpec)
//   await customers.list({ q, page })   await customers.get(id)
//   await customers.create(formData)    await customers.update(id, formData)   await customers.remove(id)
// create/update 返回 { ok: true, id } 或 { ok: false, errors: { 字段: 错误 } }。
import 'server-only'
import { count, desc, eq, ilike, or, type SQL } from 'drizzle-orm'
import type { PgColumn, PgTable } from 'drizzle-orm/pg-core'
import { z } from 'zod'
import { db } from '../db'
import { type EntityRow, type EntitySpec, type Field, searchFields } from './spec'

export type SaveResult = { ok: true, id: number } | { ok: false, errors: Record<string, string> }

type AnyTable = PgTable & { id: PgColumn }

function fieldSchema(f: Field): z.ZodType {
  const req = (s: z.ZodString) => (f.required ? s.min(1, `请填写${f.label}`) : s)
  switch (f.type) {
    case 'int': return z.string().transform((v, ctx) => {
      if (v === '') { if (f.required) ctx.addIssue({ code: 'custom', message: `请填写${f.label}` }); return null }
      const n = Number(v)
      if (!Number.isInteger(n)) { ctx.addIssue({ code: 'custom', message: `${f.label}必须是整数` }); return z.NEVER }
      return n
    })
    case 'money': return z.string().transform((v, ctx) => {
      if (v === '') { if (f.required) ctx.addIssue({ code: 'custom', message: `请填写${f.label}` }); return null }
      if (!/^-?\d+(\.\d{1,2})?$/.test(v)) { ctx.addIssue({ code: 'custom', message: `${f.label}最多两位小数` }); return z.NEVER }
      return v
    })
    case 'bool': return z.string().optional().transform(v => v === 'on' || v === 'true')
    case 'date': return req(z.string()).transform(v => v || null)
    case 'enum': return req(z.string()).refine(v => v === '' || !!f.options?.some(o => o.value === v), `${f.label}取值无效`).transform(v => v || null)
    case 'email': return req(z.string()).refine(v => v === '' || z.email().safeParse(v).success, '邮箱格式不对').transform(v => v || null)
    default: return req(z.string().trim()).transform(v => v || null)
  }
}

export function createCrud(table: AnyTable, spec: EntitySpec) {
  const shape = Object.fromEntries(spec.fields.map(f => [f.name, fieldSchema(f)]))
  const validator = z.object(shape)
  const col = (name: string) => (table as unknown as Record<string, PgColumn>)[name]

  function parse(form: FormData): { ok: true, data: Record<string, unknown> } | { ok: false, errors: Record<string, string> } {
    const raw = Object.fromEntries(spec.fields.map(f => [f.name, f.type === 'bool' ? (form.get(f.name) ?? undefined) : String(form.get(f.name) ?? '')]))
    const r = validator.safeParse(raw)
    if (r.success) return { ok: true, data: r.data as Record<string, unknown> }
    const errors: Record<string, string> = {}
    for (const issue of r.error.issues) errors[String(issue.path[0])] ??= issue.message
    return { ok: false, errors }
  }

  return {
    spec,
    async list({ q = '', page = 1, pageSize = 10 }: { q?: string, page?: number, pageSize?: number } = {}) {
      const d = await db()
      const conds = q ? searchFields(spec).map(f => ilike(col(f.name), `%${q}%`)) : []
      const where: SQL | undefined = conds.length ? or(...conds) : undefined
      const [rows, [{ total }]] = await Promise.all([
        d.select().from(table).where(where).orderBy(desc(table.id)).limit(pageSize).offset((Math.max(page, 1) - 1) * pageSize),
        d.select({ total: count() }).from(table).where(where),
      ])
      return { rows: rows as EntityRow[], total: Number(total), page, pageSize }
    },
    async get(id: number) {
      const rows = await (await db()).select().from(table).where(eq(table.id, id))
      return (rows[0] as EntityRow | undefined) ?? null
    },
    async create(form: FormData): Promise<SaveResult> {
      const p = parse(form)
      if (!p.ok) return p
      const [row] = await (await db()).insert(table).values(p.data as never).returning({ id: table.id })
      return { ok: true, id: (row as { id: number }).id }
    },
    async update(id: number, form: FormData): Promise<SaveResult> {
      const p = parse(form)
      if (!p.ok) return p
      await (await db()).update(table).set({ ...p.data, updatedAt: new Date() } as never).where(eq(table.id, id))
      return { ok: true, id }
    },
    async remove(id: number) {
      await (await db()).delete(table).where(eq(table.id, id))
    },
  }
}
