// 锁定文件：请勿修改。npm run dev / npm run check 都会先跑它，任何一条不过就退出非零。
//
// 检查四件事：
//   1. 锁定文件没被改（对照 .demo-kit/manifest.json）
//   2. 页面文件里没有手写颜色、没有任意值样式（颜色只能来自主题 token）
//   3. 页面文件不直接用 reka-ui（统一用 @/components/ui 里的组件）
//   4. 没有把密钥、私钥、令牌写进代码
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { hashFile, isEditable, lockedFiles, ROOT, walk } from './lib.mjs'

const errors = []
const fail = (file, msg) => errors.push(`  ${file}: ${msg}`)

// 1. 锁定文件
const manifestPath = join(ROOT, '.demo-kit/manifest.json')
if (!existsSync(manifestPath)) {
  fail('.demo-kit/manifest.json', '缺少清单文件，这个仓库可能不是从 demo-kit 复制来的')
}
else {
  const { files } = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const now = new Set(lockedFiles())
  for (const [rel, hash] of Object.entries(files)) {
    if (!now.has(rel)) fail(rel, '锁定文件被删除了，请恢复')
    else if (hashFile(rel) !== hash) fail(rel, '锁定文件被修改了，请恢复（只允许改 src/app/、src/theme/tokens.css、public/）')
  }
  for (const rel of now) {
    if (!(rel in files)) fail(rel, '在锁定区域新增了文件，请挪到 src/app/ 下')
  }
}

// 2–4. 内容规则：页面文件 + 模板（模板也得守同样的规矩，才能当范例）
const STYLE_RULES = [
  [/#[0-9a-fA-F]{3,8}\b(?![\w-])/, '手写了十六进制颜色，请改用主题类名（如 text-primary、bg-muted）'],
  [/\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\s*\(/, '手写了颜色函数，请改用主题类名；要换颜色就改 src/theme/tokens.css'],
  [/\b[a-z][\w-]*-\[[^\]]+\]/, '用了 Tailwind 任意值（如 text-[13px]、bg-[...]），请改用标准刻度（text-sm、p-4…）'],
  [/from\s+['"]reka-ui['"]/, '直接引用了 reka-ui，请改用 @/components/ui 里的组件'],
]
const SECRET_RULES = [
  [/AIza[0-9A-Za-z_-]{35}/, '疑似 Google API Key'],
  [/\b(?:sk|pk|rk)_(?:live|test)_[0-9A-Za-z]{10,}/, '疑似 Stripe 密钥'],
  [/\bsk-[A-Za-z0-9_-]{20,}/, '疑似 OpenAI / 大模型 API Key'],
  [/\b(?:ghp|gho|ghs|glpat)[-_][A-Za-z0-9_-]{16,}/, '疑似 GitHub / GitLab 令牌'],
  [/\bAKIA[0-9A-Z]{16}\b/, '疑似 AWS Access Key'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, '私钥'],
  [/\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, '疑似 JWT 令牌'],
]
const TEXT = /\.(?:vue|ts|tsx|js|mjs|json|css|html|md|txt|svg|ya?ml|env)$/i

for (const rel of walk()) {
  if (!TEXT.test(rel) && !/(^|\/)\.env/.test(rel)) continue
  const text = readFileSync(join(ROOT, rel), 'utf8')
  const lines = text.split(/\r?\n/)
  const page = /^src\/(?:app|templates)\/.*\.(?:vue|ts)$/.test(rel)
  lines.forEach((line, i) => {
    const at = `${rel}:${i + 1}`
    for (const [re, msg] of SECRET_RULES) if (re.test(line)) fail(at, `${msg}。Demo 一律用假数据，真实密钥不能进仓库`)
    if (!page) return
    const code = line.replace(/\/\/.*$/, '')
    for (const [re, msg] of STYLE_RULES) if (re.test(code)) fail(at, msg)
  })
  if (/(^|\/)\.env(?!\.example$)/.test(rel)) fail(rel, '.env 文件不能进仓库，Demo 不需要真实配置')
  if (isEditable(rel) && /\.(?:vue|ts)$/.test(rel) && /\bfetch\s*\(\s*['"`]https?:/.test(text)) {
    fail(rel, '调用了外部接口。Demo 只用 src/app/data 里的假数据，不连真实后端')
  }
}

if (!existsSync(join(ROOT, 'src/app/App.vue'))) fail('src/app/App.vue', '缺少页面入口，先运行 npm run new -- <模板名>')

if (errors.length) {
  console.error(`\n[demo-kit guard] 发现 ${errors.length} 处问题：\n${errors.join('\n')}\n`)
  process.exit(1)
}
console.log('[demo-kit guard] 通过')
