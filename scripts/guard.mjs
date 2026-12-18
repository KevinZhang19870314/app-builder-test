// 锁定文件：请勿修改。npm run dev / npm run check 都会先跑它，任何一条不过就退出非零。
//
// 检查：
//   1. 锁定文件没被改（对照 .demo-kit/manifest.json）
//   2. 必需文件都在
//   3. 页面里没有手写颜色、任意值样式；不直接用 radix-ui
//   4. 密钥只在服务端：不直接读 process.env，客户端组件不引用服务端模块，NEXT_PUBLIC_ 变量不能是密钥
//   5. 仓库里没有密钥、令牌、私钥、带密码的连接串、.env 文件
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { hashFile, isEditable, lockedFiles, ROOT, walk } from './lib.mjs'

const errors = []
const fail = (file, msg) => errors.push(`  ${file}: ${msg}`)

// 1. 锁定文件
const manifestPath = join(ROOT, '.demo-kit/manifest.json')
if (!existsSync(manifestPath)) {
  fail('.demo-kit/manifest.json', '缺少清单文件，这个仓库可能不是从 demo-kit fork 来的')
}
else {
  const { files } = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const now = new Set(lockedFiles())
  for (const [rel, hash] of Object.entries(files)) {
    if (!now.has(rel)) fail(rel, '锁定文件被删除了，请恢复')
    else if (hashFile(rel) !== hash) fail(rel, '锁定文件被修改了，请恢复（可改的目录见 AGENTS.md）')
  }
  for (const rel of now) {
    if (!(rel in files)) fail(rel, '在锁定区域新增了文件，请挪到 src/app、src/features、src/server 或 src/data 下')
  }
}

// 2. 必需文件
const REQUIRED = {
  'src/app/layout.tsx': '根布局',
  'src/app/api/health/route.ts': '健康检查接口（内容：export { GET } from \'@/kit/health-route\'）',
  'src/server/db/schema.ts': '数据表定义',
  'src/server/integrations/index.ts': '第三方集成入口',
  'src/data/seed.ts': '种子数据（导出 seed 函数）',
  'demo-kit.env.json': '环境变量声明',
}
for (const [rel, what] of Object.entries(REQUIRED)) {
  if (!existsSync(join(ROOT, rel))) fail(rel, `缺少${what}`)
}

let declared = {}
try {
  declared = JSON.parse(readFileSync(join(ROOT, 'demo-kit.env.json'), 'utf8')).variables ?? {}
}
catch {
  fail('demo-kit.env.json', '不是合法的 JSON')
}
const SECRETISH = /(KEY|SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE|CREDENTIAL|DATABASE_URL)/
for (const [name, v] of Object.entries(declared)) {
  if (!/^[A-Z_][A-Z0-9_]*$/.test(name)) fail('demo-kit.env.json', `变量名 ${name} 只能用大写字母、数字、下划线`)
  if (name.startsWith('NEXT_PUBLIC_') && (v.secret || SECRETISH.test(name))) {
    fail('demo-kit.env.json', `${name} 以 NEXT_PUBLIC_ 开头会被打包进浏览器代码，密钥不能这样命名`)
  }
}

// 3–5. 内容规则
const STYLE_RULES = [
  [/#[0-9a-fA-F]{3,8}\b(?![\w-])/, '手写了十六进制颜色，请改用主题类名（如 text-primary、bg-muted）'],
  [/\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\s*\(/, '手写了颜色函数，请改用主题类名；要换颜色就改 src/theme/tokens.css'],
  [/\b[a-z][\w-]*-\[[^\]]+\]/, '用了 Tailwind 任意值（如 text-[13px]、bg-[...]），请改用标准刻度（text-sm、p-4、h-96…）'],
]
const CODE_RULES = [
  [/from\s+['"](?:radix-ui|@radix-ui\/[^'"]+)['"]/, '直接引用了 radix-ui，请改用 @/components/ui 里的组件'],
  [/\bprocess\.env\b/, '直接读了 process.env，请先在 demo-kit.env.json 里声明，再用 env(\'名字\')（@/kit/env）读取'],
]
const SERVER_ONLY_IMPORT = /from\s+['"]@\/(?:server\/|kit\/(?:db|auth|env|integration|bootstrap|uploads|crud\/service))[^'"]*['"]/
const SECRET_RULES = [
  [/AIza[0-9A-Za-z_-]{35}/, '疑似 Google API Key'],
  [/\b(?:sk|pk|rk)_(?:live|test)_[0-9A-Za-z]{10,}/, '疑似 Stripe 密钥'],
  [/\bsk-[A-Za-z0-9_-]{20,}/, '疑似大模型 API Key'],
  [/\b(?:ghp|gho|ghs|glpat)[-_][A-Za-z0-9_-]{16,}/, '疑似 GitHub / GitLab 令牌'],
  [/\bAKIA[0-9A-Z]{16}\b/, '疑似 AWS Access Key'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, '私钥'],
  [/\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, '疑似 JWT 令牌'],
]
const CONN_WITH_PASSWORD = /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^\s:@/'"`]+:[^\s@/'"`]+@/
const TEXT = /\.(?:tsx?|mjs|cjs|js|json|css|html|md|txt|svg|ya?ml|sql|sh)$/i

for (const rel of walk()) {
  if (/(^|\/)\.env(?!\.example$)/.test(rel)) { fail(rel, '.env 文件不能进仓库，变量值由 Loopool 凭据管理注入'); continue }
  if (!TEXT.test(rel)) continue
  const text = readFileSync(join(ROOT, rel), 'utf8')
  const lines = text.split(/\r?\n/)
  const appCode = (isEditable(rel) || rel.startsWith('templates/')) && /\.(?:tsx?|mjs)$/.test(rel)
  const isTsx = /\.tsx$/.test(rel)
  const code = /\.(?:tsx?|mjs|cjs|js|ya?ml|sh)$/.test(rel)
  const isClient = appCode && /^\s*['"]use client['"]/.test(text)
  lines.forEach((line, i) => {
    const at = `${rel}:${i + 1}`
    for (const [re, msg] of SECRET_RULES) if (re.test(line)) fail(at, `${msg}。真实密钥不能进仓库，请放到 Loopool 凭据管理`)
    if (code && CONN_WITH_PASSWORD.test(line)) fail(at, '连接串里写了密码。请把它配成凭据（如 DATABASE_URL），代码里用 env() 读取')
    if (!appCode) return
    const stripped = line.replace(/\/\/.*$/, '')
    if (isTsx) for (const [re, msg] of STYLE_RULES) if (re.test(stripped)) fail(at, msg)
    for (const [re, msg] of CODE_RULES) if (re.test(stripped)) fail(at, msg)
    if (isClient && SERVER_ONLY_IMPORT.test(stripped)) fail(at, '客户端组件（use client）不能引用服务端模块，数据请由服务端页面通过 props 传进来')
    if (/\bNEXT_PUBLIC_[A-Z0-9_]*(?:KEY|SECRET|TOKEN|PASSWORD)/.test(stripped)) fail(at, 'NEXT_PUBLIC_ 变量会进浏览器代码，不能装密钥')
  })
  if (rel === 'src/server/db/schema.ts' || /^templates\/[^/]+\/src\/server\/db\/schema\.ts$/.test(rel)) {
    if (/from\s+['"]@\//.test(text)) fail(rel, '数据表文件不能用 @/ 别名导入（drizzle-kit 不认），请用相对路径')
  }
}

if (errors.length) {
  console.error(`\n[demo-kit guard] 发现 ${errors.length} 处问题：\n${errors.join('\n')}\n`)
  process.exit(1)
}
console.log('[demo-kit guard] 通过')
