// 客户：字段描述与增删改查（npm run gen:entity 生成，可改）。
// 改字段时：先改 src/server/db/schema.ts 里的表，再改这里的 fields，最后 npm run db:generate。
import 'server-only'
import { createCrud } from '@/kit/crud/service'
import type { EntitySpec } from '@/kit/crud/spec'
import { customers } from '@/server/db/schema'

export const customersSpec: EntitySpec = {
  path: 'customers',
  label: '客户',
  fields: [
    {
      name: 'name',
      label: '客户名称',
      type: 'text',
      required: true
    },
    {
      name: 'company',
      label: '公司',
      type: 'text'
    },
    {
      name: 'contact',
      label: '联系人',
      type: 'text'
    },
    {
      name: 'phone',
      label: '电话',
      type: 'phone'
    },
    {
      name: 'email',
      label: '邮箱',
      type: 'email'
    },
    {
      name: 'level',
      label: '等级',
      type: 'enum',
      required: true,
      options: [
        {
          value: 'vip',
          label: 'VIP'
        },
        {
          value: 'normal',
          label: '普通'
        },
        {
          value: 'potential',
          label: '潜在'
        }
      ]
    },
    {
      name: 'amount',
      label: '累计成交额',
      type: 'money'
    },
    {
      name: 'since',
      label: '首次合作',
      type: 'date'
    },
    {
      name: 'note',
      label: '备注',
      type: 'longtext'
    }
  ]
}

export const customersCrud = createCrud(customers, customersSpec)
