// 二维码（SVG）。在服务端或客户端都能渲染；固定白底黑码，深色主题下手机也能扫。
import { qrMatrix } from './qr'

export function QrCode({ value, className }: { value: string, className?: string }) {
  const m = qrMatrix(value)
  const quiet = 4
  const n = m.length + quiet * 2
  let d = ''
  m.forEach((row, y) => row.forEach((dark, x) => { if (dark) d += `M${x + quiet} ${y + quiet}h1v1h-1z` }))
  return (
    <svg viewBox={`0 0 ${n} ${n}`} role="img" aria-label="支付二维码" shapeRendering="crispEdges" className={`rounded-lg bg-white text-black ${className ?? ''}`}>
      <path d={d} fill="currentColor" />
    </svg>
  )
}
