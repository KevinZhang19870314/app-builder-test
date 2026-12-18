// 工单：字段描述与增删改查（npm run gen:entity 生成，可改）。
// 改字段时：先改 src/server/db/schema.ts 里的表，再改这里的 fields，最后 npm run db:generate。
import 'server-only'
import { createCrud } from '@/kit/crud/service'
import type { EntitySpec } from '@/kit/crud/spec'
import { tickets } from '@/server/db/schema'

export const ticketsSpec: EntitySpec = {
  path: 'tickets',
  label: '工单',
  fields: [
    {
      name: 'title',
      label: '标题',
      type: 'text',
      required: true
    },
    {
      name: 'customer',
      label: '客户',
      type: 'text'
    },
    {
      name: 'status',
      label: '状态',
      type: 'enum',
      required: true,
      options: [
        {
          value: 'todo',
          label: '待处理'
        },
        {
          value: 'doing',
          label: '处理中'
        },
        {
          value: 'review',
          label: '待确认'
        },
        {
          value: 'done',
          label: '已完成'
        }
      ]
    },
    {
      name: 'priority',
      label: '优先级',
      type: 'enum',
      required: true,
      options: [
        {
          value: 'high',
          label: '高'
        },
        {
          value: 'medium',
          label: '中'
        },
        {
          value: 'low',
          label: '低'
        }
      ]
    },
    {
      name: 'assignee',
      label: '负责人',
      type: 'text'
    },
    {
      name: 'due',
      label: '截止日期',
      type: 'date'
    },
    {
      name: 'detail',
      label: '描述',
      type: 'longtext'
    }
  ]
}

export const ticketsCrud = createCrud(tickets, ticketsSpec)
