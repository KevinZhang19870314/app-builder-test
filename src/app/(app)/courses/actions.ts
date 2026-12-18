'use server'
// 课程：表单提交与删除（npm run gen:entity 生成，已加业务校验）。
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/kit/auth'
import type { FormState } from '@/kit/crud/entity-form'
import { coursesCrud as crud, validateCourseForm } from '@/server/entities/courses'
import { deleteCourseCascade } from '@/server/gym/queries'

export async function createAction(_state: FormState, form: FormData): Promise<FormState> {
  await requireUser()
  const extra = validateCourseForm(form)
  if (extra) return { errors: extra }
  const r = await crud.create(form)
  if (!r.ok) return { errors: r.errors }
  revalidatePath('/courses')
  redirect(`/courses/${r.id}`)
}

export async function updateAction(id: number, _state: FormState, form: FormData): Promise<FormState> {
  await requireUser()
  const extra = validateCourseForm(form)
  if (extra) return { errors: extra }
  const r = await crud.update(id, form)
  if (!r.ok) return { errors: r.errors }
  revalidatePath('/courses')
  redirect(`/courses/${id}`)
}

export async function deleteAction(form: FormData): Promise<void> {
  await requireUser()
  await deleteCourseCascade(Number(form.get('id')))
  revalidatePath('/courses')
  redirect('/courses')
}
