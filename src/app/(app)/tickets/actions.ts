'use server'
// 工单：表单提交与删除（npm run gen:entity 生成，可改）。
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/kit/auth'
import type { FormState } from '@/kit/crud/entity-form'
import { ticketsCrud as crud } from '@/server/entities/tickets'

export async function createAction(_state: FormState, form: FormData): Promise<FormState> {
  await requireUser()
  const r = await crud.create(form)
  if (!r.ok) return { errors: r.errors }
  revalidatePath('/tickets')
  redirect('/tickets')
}

export async function updateAction(id: number, _state: FormState, form: FormData): Promise<FormState> {
  await requireUser()
  const r = await crud.update(id, form)
  if (!r.ok) return { errors: r.errors }
  revalidatePath('/tickets')
  redirect('/tickets')
}

export async function deleteAction(form: FormData): Promise<void> {
  await requireUser()
  await crud.remove(Number(form.get('id')))
  revalidatePath('/tickets')
}
