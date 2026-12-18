// 锁定文件：请勿修改。业务对象（实体）的字段描述，列表页、表单、校验都由它驱动。
// 这个文件前后端都能用，不能写服务端专用代码。

export type FieldType = 'text' | 'longtext' | 'int' | 'money' | 'bool' | 'date' | 'enum' | 'email' | 'phone'

export type Field = {
  name: string
  label: string
  type: FieldType
  required?: boolean
  /** 是否显示在列表里，默认 true（longtext 默认 false） */
  list?: boolean
  /** 是否参与列表搜索，默认 text/email/phone 参与 */
  search?: boolean
  /** enum 的选项 */
  options?: { value: string, label: string }[]
  placeholder?: string
}

export type EntitySpec = {
  /** 英文复数名，用作网址：/customers */
  path: string
  /** 中文名：客户 */
  label: string
  fields: Field[]
}

export type EntityRow = Record<string, unknown> & { id: number }

export function listFields(spec: EntitySpec): Field[] {
  return spec.fields.filter(f => f.list ?? f.type !== 'longtext')
}

export function searchFields(spec: EntitySpec): Field[] {
  return spec.fields.filter(f => f.search ?? ['text', 'email', 'phone'].includes(f.type))
}

export function formatValue(field: Field, value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  switch (field.type) {
    case 'bool': return value ? '是' : '否'
    case 'money': return `¥ ${Number(value).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    case 'enum': return field.options?.find(o => o.value === value)?.label ?? String(value)
    case 'date': return String(value).slice(0, 10)
    default: return String(value)
  }
}
