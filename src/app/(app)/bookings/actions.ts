'use server'
// 预约：新建、签到、取消。业务规则都在 src/server/gym/bookings.ts 里校验。
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '@/kit/auth'
import { cancelBooking, checkInBooking, createBooking } from '@/server/gym/bookings'

export type ActionResult = { ok: boolean, message: string }
export type CreateState = { error?: string }

function refresh() {
  revalidatePath('/bookings')
  revalidatePath('/courses', 'layout')
  revalidatePath('/members', 'layout')
  revalidatePath('/dashboard')
}

export async function createBookingAction(_state: CreateState, form: FormData): Promise<CreateState> {
  await requireUser()
  const r = await createBooking(Number(form.get('memberId')), Number(form.get('courseId')))
  if (!r.ok) return { error: r.error }
  refresh()
  const back = String(form.get('back') ?? '')
  redirect(/^\/(courses|members)\/\d+$/.test(back) ? `${back}?booked=${r.id}` : `/bookings?booked=${r.id}`)
}

export async function checkInAction(id: number): Promise<ActionResult> {
  await requireUser()
  const r = await checkInBooking(id)
  if (r.ok) refresh()
  return r.ok ? { ok: true, message: r.message } : { ok: false, message: r.error }
}

export async function cancelAction(id: number): Promise<ActionResult> {
  await requireUser()
  const r = await cancelBooking(id)
  if (r.ok) refresh()
  return r.ok ? { ok: true, message: r.message } : { ok: false, message: r.error }
}
