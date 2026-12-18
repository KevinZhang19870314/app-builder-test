'use client'
// 详情页底部带文字的删除按钮，点了先弹二次确认（和 @/kit/crud/delete-button 同样的交互，按钮带说明文字）。
import { useState } from 'react'
import { Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

export function ConfirmDelete({ id, buttonLabel, title, description, action }: {
  id: number
  buttonLabel: string
  title: string
  description: string
  action: (form: FormData) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="destructive" size="sm"><Trash2Icon data-icon="inline-start" />{buttonLabel}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild><Button type="button" variant="outline">取消</Button></DialogClose>
          <form action={action}>
            <input type="hidden" name="id" value={id} />
            <Button type="submit" variant="destructive">确认删除</Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
