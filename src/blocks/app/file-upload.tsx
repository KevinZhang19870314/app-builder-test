'use client'
// 积木：文件上传（拖进来或点选，传到 /api/uploads）。先按 src/kit/uploads.ts 顶部说明开启上传接口。
//   <FileUpload onUploaded={f => …} />   f = { name, url, size }
import { useRef, useState } from 'react'
import { UploadIcon } from 'lucide-react'
import { Progress } from '@/components/ui/progress'

export type Uploaded = { name: string, url: string, size: number }

export function FileUpload({ accept, onUploaded, hint = '支持图片、PDF、CSV，单个文件不超过 10 MB' }: {
  accept?: string
  onUploaded?: (file: Uploaded) => void
  hint?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<Uploaded[]>([])

  async function upload(files: FileList | null) {
    if (!files?.length) return
    setBusy(true)
    setError('')
    for (const file of Array.from(files)) {
      const body = new FormData()
      body.append('file', file)
      const res = await fetch('/api/uploads', { method: 'POST', body })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? '上传失败'); continue }
      setDone(d => [...d, data])
      onUploaded?.(data)
    }
    setBusy(false)
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); upload(e.dataTransfer.files) }}
        className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-8 text-center transition-colors hover:bg-muted/50"
      >
        <UploadIcon className="size-6 text-muted-foreground" />
        <span className="text-sm font-medium">点击或拖拽文件到这里上传</span>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </button>
      <input ref={input} type="file" accept={accept} multiple hidden onChange={e => upload(e.target.files)} />
      {busy && <Progress value={60} />}
      {error && <p className="text-sm text-destructive">{error}</p>}
      {done.length > 0 && (
        <ul className="flex flex-col gap-1 text-sm">
          {done.map(f => <li key={f.url}><a href={f.url} target="_blank" rel="noreferrer" className="text-primary hover:underline">{f.name}</a></li>)}
        </ul>
      )}
    </div>
  )
}
