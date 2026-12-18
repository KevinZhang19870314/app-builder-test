// 锁定文件：请勿修改。切换起步模板。
// 用法：
//   npm run new                        列出可用模板和主题
//   npm run new -- app                 用 app 模板重建应用代码（src/app、src/features、src/server、src/data、demo-kit.env.json）
//   npm run new -- landing dark-tech   同时把主题切到 dark-tech
//   npm run new -- app --force         应用代码已改过时也强制覆盖
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, TEMPLATE_OWNED } from './lib.mjs'

const args = process.argv.slice(2)
const force = args.includes('--force')
const [id, preset] = args.filter(a => !a.startsWith('--'))

const templatesDir = join(ROOT, 'templates')
const presetsDir = join(ROOT, 'src/theme/presets')
const templates = readdirSync(templatesDir).filter(d => existsSync(join(templatesDir, d, 'template.json')))
const presets = readdirSync(presetsDir).filter(f => f.endsWith('.css')).map(f => f.slice(0, -4))
const marker = join(ROOT, 'src/app/.template')

if (!id) {
  console.log('可用模板：')
  for (const t of templates) {
    const meta = JSON.parse(readFileSync(join(templatesDir, t, 'template.json'), 'utf8'))
    console.log(`  ${t.padEnd(10)} ${meta.name}：${meta.description}`)
  }
  console.log(`可用主题：${presets.join('、')}`)
  if (existsSync(marker)) console.log(`当前模板：${readFileSync(marker, 'utf8').trim()}`)
  process.exit(0)
}
if (!templates.includes(id)) {
  console.error(`没有叫 ${id} 的模板，可选：${templates.join('、')}`)
  process.exit(1)
}
if (preset && !presets.includes(preset)) {
  console.error(`没有叫 ${preset} 的主题，可选：${presets.join('、')}`)
  process.exit(1)
}
if (existsSync(join(ROOT, 'src/app')) && !force) {
  const current = existsSync(marker) ? readFileSync(marker, 'utf8').trim() : '(未知)'
  console.error(`应用代码已存在（当前模板：${current}）。换模板会覆盖 src/app、src/features、src/server、src/data；确认要换就加 --force。`)
  process.exit(1)
}

for (const rel of TEMPLATE_OWNED) rmSync(join(ROOT, rel), { recursive: true, force: true })
const src = join(templatesDir, id)
for (const name of readdirSync(src)) {
  if (name === 'template.json') continue
  cpSync(join(src, name), join(ROOT, name), { recursive: true })
}
writeFileSync(marker, `${id}\n`)

if (preset) {
  const tokens = join(ROOT, 'src/theme/tokens.css')
  const css = readFileSync(tokens, 'utf8').replace(/@import\s+"\.\/presets\/[\w-]+\.css";/, `@import "./presets/${preset}.css";`)
  writeFileSync(tokens, css)
}
console.log(`已用模板 ${id} 生成应用代码${preset ? `，主题 ${preset}` : ''}。运行 npm run dev 预览。`)
console.log('注意：换模板后数据表可能变了。本地开发库可删除 .demo-kit/pgdata 重建。')
