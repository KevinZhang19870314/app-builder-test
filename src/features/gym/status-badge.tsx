// 状态标签：会员状态、预约状态、卡类型。服务端和客户端都能用。
import { Badge } from '@/components/ui/badge'
import { bookingStatusOptions, cardTypeOptions, memberStatusOptions, optionLabel, recordKindOptions } from './options'

type Variant = 'default' | 'secondary' | 'destructive' | 'outline'

const memberVariant: Record<string, Variant> = { active: 'default', expired: 'secondary', frozen: 'outline' }
const recordVariant: Record<string, Variant> = { open: 'default', renew: 'default', topup: 'default', checkin: 'outline', adjust: 'secondary' }
const bookingVariant: Record<string, Variant> = { booked: 'outline', checked_in: 'default', cancelled: 'secondary', absent: 'destructive' }

export function MemberStatusBadge({ status }: { status: string }) {
  return <Badge variant={memberVariant[status] ?? 'secondary'}>{optionLabel(memberStatusOptions, status)}</Badge>
}

export function BookingStatusBadge({ status }: { status: string }) {
  return <Badge variant={bookingVariant[status] ?? 'secondary'}>{optionLabel(bookingStatusOptions, status)}</Badge>
}

export function CardTypeBadge({ type }: { type: string }) {
  return <Badge variant="secondary">{optionLabel(cardTypeOptions, type)}</Badge>
}

export function RecordKindBadge({ kind }: { kind: string }) {
  return <Badge variant={recordVariant[kind] ?? 'secondary'}>{optionLabel(recordKindOptions, kind)}</Badge>
}
