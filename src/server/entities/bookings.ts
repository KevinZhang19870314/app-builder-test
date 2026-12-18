// 预约：字段描述（npm run gen:entity 生成，可改）。
// 预约的新建、签到、取消有业务规则（满员、会员有效期、次卡次数），统一走 src/server/gym/bookings.ts，
// 不用通用增删改查。
import 'server-only'
import type { EntitySpec } from '@/kit/crud/spec'
import { bookingStatusOptions } from '@/features/gym/options'

export const bookingsSpec: EntitySpec = {
  path: 'bookings',
  label: '预约',
  fields: [
    { name: 'memberId', label: '会员', type: 'int', required: true },
    { name: 'courseId', label: '课程', type: 'int', required: true },
    { name: 'bookingDate', label: '预约日期', type: 'date' },
    { name: 'status', label: '状态', type: 'enum', required: true, options: bookingStatusOptions },
  ],
}
