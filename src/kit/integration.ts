// 锁定文件：请勿修改。第三方集成的统一写法：配了凭证走真实实现，没配就用模拟实现。
//
// 例（写在 src/server/integrations/ 下）：
//   export const payment = defineIntegration({
//     id: 'payment', label: '在线支付', env: ['STRIPE_SECRET_KEY'],
//     real: () => stripePayment(env('STRIPE_SECRET_KEY')!),
//     mock: () => mockPayment,
//   })
//   ……调用处：await payment().createCheckout(...)
//
// 模拟实现是「还没配凭证时」的默认行为，不是能力上限：凭证一配好，同一份代码就走真实服务。
import 'server-only'
import { type EnvName, hasEnv } from './env'

export type IntegrationInfo = {
  id: string
  label: string
  env: EnvName[]
  mode: 'real' | 'mock'
  missing: EnvName[]
}

const registry = new Map<string, Omit<IntegrationInfo, 'mode' | 'missing'>>()

export function defineIntegration<T>(def: {
  id: string
  label: string
  env: EnvName[]
  real: () => T
  mock: () => T
}): (() => T) & { mode: () => 'real' | 'mock' } {
  registry.set(def.id, { id: def.id, label: def.label, env: def.env })
  const mode = () => (hasEnv(...def.env) ? 'real' : 'mock') as 'real' | 'mock'
  const get = () => (mode() === 'real' ? def.real() : def.mock())
  return Object.assign(get, { mode })
}

/** 所有已注册集成的当前状态（给「集成状态」页面和 /api/health 用）。 */
export function integrationStatus(): IntegrationInfo[] {
  return [...registry.values()].map(i => {
    const missing = i.env.filter(n => !hasEnv(n))
    return { ...i, mode: missing.length ? 'mock' : 'real', missing }
  })
}
