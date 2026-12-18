// 会员：字段描述与增删改查（npm run gen:entity 生成，可改）。
// 改字段时：先改 src/server/db/schema.ts 里的表，再改这里的 fields，最后 npm run db:generate。
import 'server-only'
import { createCrud } from '@/kit/crud/service'
import type { EntitySpec } from '@/kit/crud/spec'
import { cardTypeOptions, memberStatusOptions } from '@/features/gym/options'
import { members } from '@/server/db/schema'

export const membersSpec: EntitySpec = {
  path: 'members',
  label: '会员',
  fields: [
    { name: 'name', label: '姓名', type: 'text', required: true, placeholder: '如：陈先生' },
    { name: 'phone', label: '手机号', type: 'phone', placeholder: '139 0000 0000' },
    { name: 'cardType', label: '卡类型', type: 'enum', required: true, options: cardTypeOptions },
    { name: 'startDate', label: '开卡日期', type: 'date', required: true },
    { name: 'endDate', label: '到期日期', type: 'date', required: true },
    { name: 'remainingTimes', label: '剩余次数', type: 'int', placeholder: '次卡必填' },
    { name: 'status', label: '状态', type: 'enum', required: true, options: memberStatusOptions },
  ],
}

export const membersCrud = createCrud(members, membersSpec)

/** 生成器之外的业务校验：日期先后、次卡必须填次数。 */
export function validateMemberForm(form: FormData): Record<string, string> | null {
  const errors: Record<string, string> = {}
  const start = String(form.get('startDate') ?? '')
  const end = String(form.get('endDate') ?? '')
  if (start && end && end < start) errors.endDate = '到期日期不能早于开卡日期'
  const times = String(form.get('remainingTimes') ?? '').trim()
  if (form.get('cardType') === 'times' && times === '') errors.remainingTimes = '次卡请填写剩余次数'
  if (times !== '' && Number(times) < 0) errors.remainingTimes = '剩余次数不能小于 0'
  return Object.keys(errors).length ? errors : null
}
