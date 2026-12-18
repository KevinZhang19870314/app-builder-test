// 锁定文件：请勿修改。仅 demo-kit 维护者发版前运行：npm run manifest
// 把所有锁定文件的哈希写进 .demo-kit/manifest.json，guard 用它判断锁定文件有没有被改。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { hashFile, lockedFiles, ROOT } from './lib.mjs'

const version = readFileSync(join(ROOT, '.demo-kit/version'), 'utf8').trim()
const files = Object.fromEntries(lockedFiles().map(rel => [rel, hashFile(rel)]))
mkdirSync(join(ROOT, '.demo-kit'), { recursive: true })
writeFileSync(join(ROOT, '.demo-kit/manifest.json'), `${JSON.stringify({ version, files }, null, 2)}\n`)
console.log(`manifest: ${Object.keys(files).length} 个锁定文件，版本 ${version}`)
