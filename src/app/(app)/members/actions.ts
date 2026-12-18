'use server'
// 会员：表单提交与删除（npm run gen:entity 生成，已加业务校验）。
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/kit/auth'
import type { FormState } from '@/kit/crud/entity-form'
import { membersCrud as crud, validateMemberForm } from '@/server/entities/members'
import { deleteMemberCascade } from '@/server/gym/queries'

export async function createAction(_state: FormState, form: FormData): Promise<FormState> {
  await requireUser()
  const extra = validateMemberForm(form)
  if (extra) return { errors: extra }
  const r = await crud.create(form)
  if (!r.ok) return { errors: r.errors }
  revalidatePath('/members')
  redirect(`/members/${r.id}`)
}

export async function updateAction(id: number, _state: FormState, form: FormData): Promise<FormState> {
  await requireUser()
  const extra = validateMemberForm(form)
  if (extra) return { errors: extra }
  const r = await crud.update(id, form)
  if (!r.ok) return { errors: r.errors }
  revalidatePath('/members')
  redirect(`/members/${id}`)
}

export async function deleteAction(form: FormData): Promise<void> {
  await requireUser()
  await deleteMemberCascade(Number(form.get('id')))
  revalidatePath('/members')
  redirect('/members')
}
