// 新建课程（npm run gen:entity 生成，已预填常用默认值）。
import { EntityForm } from '@/kit/crud/entity-form'
import { PageHeader } from '@/kit/shell/page-header'
import { isDateStr, todayStr } from '@/features/gym/dates'
import { coursesCrud as crud } from '@/server/entities/courses'
import { createAction } from '../actions'

export default async function Page({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const { date } = await searchParams
  return (
    <>
      <PageHeader title="新建课程" description="排进课程表后，前台就能给会员预约。" />
      <EntityForm spec={crud.spec} action={createAction} submitLabel="创建" values={{ date: isDateStr(date) ? date : todayStr(), duration: 60, capacity: 15 }} />
    </>
  )
}
