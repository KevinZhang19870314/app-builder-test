// 锁定文件：请勿修改。
// 用法：
//   npm run new                         列出可用模板
//   npm run new -- landing              用 landing 模板重建 src/app/
//   npm run new -- landing dark-tech    同时把主题切到 dark-tech
//   npm run new -- landing --force      src/app/ 已改过时也强制覆盖
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT } from './lib.mjs'

const args = process.argv.slice(2)
const force = args.includes('--force')
const [id, preset] = args.filter(a => !a.startsWith('--'))

const templatesDir = join(ROOT, 'src/templates')
const presetsDir = join(ROOT, 'src/theme/presets')
const templates = readdirSync(templatesDir).filter(d => existsSync(join(templatesDir, d, 'template.json')))
const presets = readdirSync(presetsDir).filter(f => f.endsWith('.css')).map(f => f.slice(0, -4))

if (!id) {
  console.log('可用模板：')
  for (const t of templates) {
    const meta = JSON.parse(readFileSync(join(templatesDir, t, 'template.json'), 'utf8'))
    console.log(`  ${t.padEnd(10)} ${meta.name}：${meta.description}`)
  }
  console.log(`可用主题：${presets.join('、')}`)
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

const appDir = join(ROOT, 'src/app')
const marker = join(appDir, '.template')
if (existsSync(appDir) && !force) {
  const current = existsSync(marker) ? readFileSync(marker, 'utf8').trim() : '(未知)'
  console.error(`src/app/ 已存在（当前模板：${current}）。覆盖会丢掉已做的修改；确认要换就加 --force。`)
  process.exit(1)
}

rmSync(appDir, { recursive: true, force: true })
cpSync(join(templatesDir, id), appDir, { recursive: true })
rmSync(join(appDir, 'template.json'))
writeFileSync(marker, `${id}\n`)

if (preset) {
  const tokens = join(ROOT, 'src/theme/tokens.css')
  const css = readFileSync(tokens, 'utf8').replace(/@import\s+"\.\/presets\/[\w-]+\.css";/, `@import "./presets/${preset}.css";`)
  writeFileSync(tokens, css)
}
console.log(`已用模板 ${id} 生成 src/app/${preset ? `，主题 ${preset}` : ''}。运行 npm run dev 预览。`)
