// 新建会员（npm run gen:entity 生成，已预填常用默认值）。
import { EntityForm } from '@/kit/crud/entity-form'
import { PageHeader } from '@/kit/shell/page-header'
import { addDays, todayStr } from '@/features/gym/dates'
import { membersCrud as crud } from '@/server/entities/members'
import { createAction } from '../actions'

export default function Page() {
  const today = todayStr()
  return (
    <>
      <PageHeader title="新建会员" description="次卡请填写剩余次数，其它卡种按有效期计算。" />
      <EntityForm spec={crud.spec} action={createAction} submitLabel="创建" values={{ cardType: 'monthly', status: 'active', startDate: today, endDate: addDays(today, 30) }} />
    </>
  )
}
