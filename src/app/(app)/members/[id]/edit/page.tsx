// 编辑会员（npm run gen:entity 生成，可改）。
import { notFound } from 'next/navigation'
import { EntityForm } from '@/kit/crud/entity-form'
import { PageHeader } from '@/kit/shell/page-header'
import { membersCrud as crud } from '@/server/entities/members'
import { updateAction } from '../../actions'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  const row = Number.isInteger(id) ? await crud.get(id) : null
  if (!row) notFound()
  return (
    <>
      <PageHeader title={`编辑会员：${String(row.name)}`} description="续卡时改到期日期；次卡充值时改剩余次数。" />
      <EntityForm spec={crud.spec} action={updateAction.bind(null, id)} values={row} />
    </>
  )
}
