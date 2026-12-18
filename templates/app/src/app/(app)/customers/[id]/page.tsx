// 编辑客户（npm run gen:entity 生成，可改）。
import { notFound } from 'next/navigation'
import { EntityForm } from '@/kit/crud/entity-form'
import { PageHeader } from '@/kit/shell/page-header'
import { customersCrud as crud } from '@/server/entities/customers'
import { updateAction } from '../actions'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  const row = Number.isInteger(id) ? await crud.get(id) : null
  if (!row) notFound()
  return (
    <>
      <PageHeader title="编辑客户" />
      <EntityForm spec={crud.spec} action={updateAction.bind(null, id)} values={row} />
    </>
  )
}
