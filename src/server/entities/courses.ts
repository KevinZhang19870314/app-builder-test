// 课程：字段描述与增删改查（npm run gen:entity 生成，可改）。
// 改字段时：先改 src/server/db/schema.ts 里的表，再改这里的 fields，最后 npm run db:generate。
import 'server-only'
import { createCrud } from '@/kit/crud/service'
import type { EntitySpec } from '@/kit/crud/spec'
import { courseTypeOptions } from '@/features/gym/options'
import { courses } from '@/server/db/schema'

export const coursesSpec: EntitySpec = {
  path: 'courses',
  label: '课程',
  fields: [
    { name: 'name', label: '课程名', type: 'text', required: true, placeholder: '如：燃脂动感单车' },
    { name: 'type', label: '类型', type: 'enum', required: true, options: courseTypeOptions },
    { name: 'coach', label: '教练', type: 'text', placeholder: '如：许教练' },
    { name: 'room', label: '教室', type: 'text', placeholder: '如：单车房' },
    { name: 'date', label: '上课日期', type: 'date', required: true },
    { name: 'startTime', label: '开始时间', type: 'text', required: true, placeholder: '18:30' },
    { name: 'duration', label: '时长（分钟）', type: 'int', placeholder: '60' },
    { name: 'capacity', label: '容量（人）', type: 'int', required: true, placeholder: '20' },
  ],
}

export const coursesCrud = createCrud(courses, coursesSpec)

/** 生成器之外的业务校验：时间格式、容量和时长为正数。 */
export function validateCourseForm(form: FormData): Record<string, string> | null {
  const errors: Record<string, string> = {}
  const time = String(form.get('startTime') ?? '').trim()
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.startTime = '请按 18:30 这样的格式填写'
  const cap = String(form.get('capacity') ?? '').trim()
  if (cap !== '' && Number(cap) <= 0) errors.capacity = '容量至少 1 人'
  const dur = String(form.get('duration') ?? '').trim()
  if (dur !== '' && Number(dur) <= 0) errors.duration = '时长需大于 0'
  return Object.keys(errors).length ? errors : null
}
