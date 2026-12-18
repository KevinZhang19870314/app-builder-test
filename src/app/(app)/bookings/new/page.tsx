// 新建预约：选会员 + 选课程，服务端校验满员、会员有效期、次卡次数。
import { PageHeader } from '@/kit/shell/page-header'
import { BookingForm } from '@/features/gym/booking-form'
import { monthDay, weekdayLabel } from '@/features/gym/dates'
import { cardTypeOptions, memberStatusOptions, optionLabel } from '@/features/gym/options'
import { bookingFormOptions } from '@/server/gym/queries'
import { createBookingAction } from '../actions'

export default async function Page({ searchParams }: { searchParams: Promise<{ memberId?: string, courseId?: string }> }) {
  const sp = await searchParams
  const memberId = Number(sp.memberId) || undefined
  const courseId = Number(sp.courseId) || undefined
  const { today, members, courses } = await bookingFormOptions()
  const memberOptions = members.map(m => {
    const card = optionLabel(cardTypeOptions, m.cardType)
    const state = m.status !== 'active' ? optionLabel(memberStatusOptions, m.status) : m.endDate && m.endDate < today ? '已过期' : ''
    const extra = m.cardType === 'times' ? `剩 ${m.remainingTimes ?? 0} 次` : `至 ${m.endDate ?? '—'}`
    return { id: m.id, label: m.name, hint: `（${card} · ${extra}${state ? ` · ${state}` : ''}）` }
  })
  const courseOptions = courses.map(c => ({
    id: c.id,
    label: `${monthDay(c.date)} ${weekdayLabel(c.date)} ${c.startTime} ${c.name}`,
    hint: `（${c.booked}/${c.capacity}${c.booked >= c.capacity ? ' 已满' : ''}）`,
  }))
  const back = courseId ? `/courses/${courseId}` : memberId ? `/members/${memberId}` : '/bookings'
  return (
    <>
      <PageHeader title="新建预约" description="提交时会检查课程是否满员、会员卡是否有效、次卡是否还有次数。" />
      <BookingForm action={createBookingAction} members={memberOptions} courses={courseOptions} memberId={memberId} courseId={courseId} back={back} />
    </>
  )
}
