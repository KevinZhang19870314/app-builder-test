// 客户列表（npm run gen:entity 生成，可改）。
import { EntityTable } from '@/kit/crud/entity-table'
import { PageHeader } from '@/kit/shell/page-header'
import { customersCrud as crud } from '@/server/entities/customers'
import { deleteAction } from './actions'

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string, page?: string }> }) {
  const { q = '', page = '1' } = await searchParams
  const data = await crud.list({ q, page: Math.max(1, Number(page) || 1) })
  return (
    <>
      <PageHeader title="客户" description="管理全部客户，支持搜索、新建、编辑和删除。" />
      <EntityTable spec={crud.spec} rows={data.rows} total={data.total} page={data.page} pageSize={data.pageSize} q={q} deleteAction={deleteAction} />
    </>
  )
}
