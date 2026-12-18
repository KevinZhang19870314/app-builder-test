'use client'
// 新建预约表单：下拉选会员、选课程。能不能约（满员、过期、次卡用完）由服务端校验，错误显示在表单里。
import Link from 'next/link'
import { useActionState, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export type PickOption = { id: number, label: string, hint: string }

export function BookingForm({ action, members, courses, memberId, courseId, back }: {
  action: (state: { error?: string }, form: FormData) => Promise<{ error?: string }>
  members: PickOption[]
  courses: PickOption[]
  memberId?: number
  courseId?: number
  back: string
}) {
  const [state, formAction, pending] = useActionState(action, {})
  // 受控选择：提交失败（如满员）后表单会被重置，这里保住已选的会员和课程，改一项就能重新提交。
  const [member, setMember] = useState(memberId ? String(memberId) : '')
  const [course, setCourse] = useState(courseId ? String(courseId) : '')
  return (
    <form action={formAction}>
      <input type="hidden" name="back" value={back} />
      <Card>
        <CardContent>
          <FieldGroup className="grid gap-6 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="memberId">会员<span className="text-destructive">*</span></FieldLabel>
              <Select name="memberId" value={member} onValueChange={setMember} required>
                <SelectTrigger id="memberId" className="w-full"><SelectValue placeholder="选择会员" /></SelectTrigger>
                <SelectContent>
                  {members.map(m => (
                    <SelectItem key={m.id} value={String(m.id)}>{m.label}<span className="text-muted-foreground">{m.hint}</span></SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>会员卡需有效且未过期，次卡需还有剩余次数</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="courseId">课程<span className="text-destructive">*</span></FieldLabel>
              <Select name="courseId" value={course} onValueChange={setCourse} required>
                <SelectTrigger id="courseId" className="w-full"><SelectValue placeholder="选择课程" /></SelectTrigger>
                <SelectContent>
                  {courses.map(c => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.label}<span className="text-muted-foreground">{c.hint}</span></SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>显示今天起 14 天内的课程，括号里是已约 / 容量</FieldDescription>
            </Field>
          </FieldGroup>
          {state.error && <FieldError className="mt-4">{state.error}</FieldError>}
        </CardContent>
        <CardFooter className="justify-end gap-2 border-t">
          <Button asChild variant="outline"><Link href={back}>取消</Link></Button>
          <Button type="submit" disabled={pending}>{pending ? '提交中…' : '确认预约'}</Button>
        </CardFooter>
      </Card>
    </form>
  )
}
