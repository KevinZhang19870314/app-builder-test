// 锁定文件：请勿修改。读取环境变量的唯一入口（只能在服务端用）。
//
// 变量要先在根目录 demo-kit.env.json 里声明，再用 env('名字') 读取；
// 值由 Loopool 凭据管理注入，代码和仓库里永远不写真实值。
import 'server-only'
import spec from '@root/demo-kit.env.json'

type Spec = { variables: Record<string, { required?: boolean, secret?: boolean, description?: string }> }
const declared = (spec as Spec).variables

export type EnvName = keyof typeof spec.variables

/** 读取一个已声明的变量；没配置时返回 undefined。 */
export function env(name: EnvName): string | undefined {
  if (!(name in declared)) throw new Error(`环境变量 ${String(name)} 没有在 demo-kit.env.json 里声明`)
  const value = process.env[name as string]
  return value === undefined || value === '' ? undefined : value
}

/** 这些变量是否都已配置。 */
export function hasEnv(...names: EnvName[]): boolean {
  return names.every(n => env(n) !== undefined)
}

/** 声明为 required 但没配置的变量。 */
export function missingRequiredEnv(): string[] {
  return Object.entries(declared)
    .filter(([name, v]) => v.required && !process.env[name])
    .map(([name]) => name)
}

export function envDescription(name: string): string {
  return declared[name]?.description ?? ''
}
