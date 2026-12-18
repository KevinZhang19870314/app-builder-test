// 编辑课程（npm run gen:entity 生成，可改）。
import { notFound } from 'next/navigation'
import { EntityForm } from '@/kit/crud/entity-form'
import { PageHeader } from '@/kit/shell/page-header'
import { coursesCrud as crud } from '@/server/entities/courses'
import { updateAction } from '../../actions'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  const row = Number.isInteger(id) ? await crud.get(id) : null
  if (!row) notFound()
  return (
    <>
      <PageHeader title={`编辑课程：${String(row.name)}`} description="容量调小后，已有的预约不受影响，但不能再新增。" />
      <EntityForm spec={crud.spec} action={updateAction.bind(null, id)} values={row} />
    </>
  )
}
