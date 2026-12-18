'use client'
// 锁定文件：请勿修改。带二次确认的删除按钮。
import { useState } from 'react'
import { Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

export function DeleteButton({ id, label, name, action }: {
  id: number
  /** 实体中文名，例如「客户」 */
  label: string
  /** 这一条的名字，用于提示 */
  name?: string
  action: (form: FormData) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label="删除"><Trash2Icon /></Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>删除{label}</DialogTitle>
          <DialogDescription>{name ? `确定删除「${name}」吗？` : `确定删除这条${label}吗？`}删除后无法恢复。</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild><Button type="button" variant="outline">取消</Button></DialogClose>
          <form action={async (form) => { await action(form); setOpen(false) }}>
            <input type="hidden" name="id" value={id} />
            <Button type="submit" variant="destructive">确认删除</Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
