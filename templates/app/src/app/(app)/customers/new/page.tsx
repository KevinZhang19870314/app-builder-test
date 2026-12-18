// 新建客户（npm run gen:entity 生成，可改）。
import { EntityForm } from '@/kit/crud/entity-form'
import { PageHeader } from '@/kit/shell/page-header'
import { customersCrud as crud } from '@/server/entities/customers'
import { createAction } from '../actions'

export default function Page() {
  return (
    <>
      <PageHeader title="新建客户" />
      <EntityForm spec={crud.spec} action={createAction} submitLabel="创建" />
    </>
  )
}
