// 运行时主题配置：从凭据管理注入的变量读取，只在服务端用。
import 'server-only'
import { env } from '@/kit/env'

// 只接受这几种颜色写法，其它一律忽略，防止把任意内容写进页面样式。
const COLOR_PATTERNS = [
  /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i,
  /^[a-z]{3,20}$/i,
  /^(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|hwb)\([0-9.,%\s/+-]{1,60}(?:deg|turn|rad)?[0-9.,%\s/+-]{0,30}\)$/i,
]

/** 页面标题颜色（THEME_HEADING_COLOR）。没配或格式不对返回 undefined，用 tokens.css 的默认值。 */
export function headingColor(): string | undefined {
  const raw = env('THEME_HEADING_COLOR')?.trim()
  if (!raw) return undefined
  return COLOR_PATTERNS.some(re => re.test(raw)) ? raw : undefined
}
