// 微信支付集成（可改）。配齐商户参数走微信支付 APIv3「Native 扫码支付」，没配走模拟支付。
// 真实流程：下单拿到 code_url → 页面显示二维码 → 会员用微信扫码付款 →
//   微信回调 /api/wechatpay/notify，同时支付页每 2 秒查一次订单状态，任一方确认成功即给会员续费。
// 模拟流程：二维码指向本站的模拟付款页，手机扫码或点「模拟支付」都能走完全流程。
import 'server-only'
import { createDecipheriv, createPrivateKey, createSign, randomBytes, type KeyObject } from 'node:crypto'
import { env } from '@/kit/env'
import { defineIntegration } from '@/kit/integration'

const API = 'https://api.mch.weixin.qq.com'

export type NativeOrderInput = {
  orderNo: string
  description: string
  /** 金额，单位分 */
  totalFen: number
  expiresAt: Date
  notifyUrl: string
  /** 模拟模式下二维码指向的地址 */
  mockPayUrl: string
}
export type TradeState = 'SUCCESS' | 'NOTPAY' | 'CLOSED' | 'REFUND' | 'REVOKED' | 'USERPAYING' | 'PAYERROR' | 'UNKNOWN'
export type TradeQuery = { state: TradeState, transactionId?: string, totalFen?: number }

export type WechatPay = {
  createNativeOrder(input: NativeOrderInput): Promise<{ codeUrl: string }>
  queryOrder(orderNo: string): Promise<TradeQuery>
  closeOrder(orderNo: string): Promise<void>
  /** 解密支付结果通知，返回商户订单号；解不开（不是微信发来的）返回 null。 */
  parseNotify(body: string): { orderNo: string } | null
}

/** 私钥既可以是完整 PEM，也可以是去掉首尾行的 base64；凭据里的 \n 会被还原成换行。 */
function loadPrivateKey(raw: string): KeyObject {
  const text = raw.replace(/\\n/g, '\n').trim()
  if (text.includes('-----')) return createPrivateKey(text)
  return createPrivateKey({ key: Buffer.from(text.replace(/\s+/g, ''), 'base64'), format: 'der', type: 'pkcs8' })
}

/** 北京时间的 RFC3339 格式，微信要求带时区。 */
function rfc3339(d: Date): string {
  const t = new Date(d.getTime() + 8 * 3600_000).toISOString().slice(0, 19)
  return `${t}+08:00`
}

function realWechatPay(cfg: { appid: string, mchid: string, serialNo: string, privateKey: string, apiV3Key: string }): WechatPay {
  const key = loadPrivateKey(cfg.privateKey)

  async function call<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<{ status: number, data: T }> {
    const payload = body === undefined ? '' : JSON.stringify(body)
    const timestamp = String(Math.floor(Date.now() / 1000))
    const nonce = randomBytes(16).toString('hex')
    const signature = createSign('RSA-SHA256').update(`${method}\n${path}\n${timestamp}\n${nonce}\n${payload}\n`).sign(key, 'base64')
    const res = await fetch(`${API}${path}`, {
      method,
      headers: {
        'Authorization': `WECHATPAY2-SHA256-RSA2048 mchid="${cfg.mchid}",nonce_str="${nonce}",signature="${signature}",timestamp="${timestamp}",serial_no="${cfg.serialNo}"`,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'demo-kit-gym/1.0',
      },
      body: method === 'POST' ? payload : undefined,
    })
    const text = await res.text()
    return { status: res.status, data: (text ? JSON.parse(text) : {}) as T }
  }

  return {
    async createNativeOrder(i) {
      const { status, data } = await call<{ code_url?: string, code?: string, message?: string }>('POST', '/v3/pay/transactions/native', {
        appid: cfg.appid,
        mchid: cfg.mchid,
        description: i.description.slice(0, 127),
        out_trade_no: i.orderNo,
        time_expire: rfc3339(i.expiresAt),
        notify_url: i.notifyUrl,
        amount: { total: i.totalFen, currency: 'CNY' },
      })
      if (status !== 200 || !data.code_url) throw new Error(`微信支付下单失败：${data.message ?? data.code ?? status}`)
      return { codeUrl: data.code_url }
    },
    async queryOrder(orderNo) {
      const { status, data } = await call<{ trade_state?: TradeState, transaction_id?: string, amount?: { total?: number }, message?: string }>(
        'GET', `/v3/pay/transactions/out-trade-no/${encodeURIComponent(orderNo)}?mchid=${cfg.mchid}`)
      if (status === 404) return { state: 'NOTPAY' }
      if (status !== 200) throw new Error(`查询微信支付订单失败：${data.message ?? status}`)
      return { state: data.trade_state ?? 'UNKNOWN', transactionId: data.transaction_id, totalFen: data.amount?.total }
    },
    async closeOrder(orderNo) {
      await call('POST', `/v3/pay/transactions/out-trade-no/${encodeURIComponent(orderNo)}/close`, { mchid: cfg.mchid })
    },
    parseNotify(body) {
      try {
        const msg = JSON.parse(body) as { resource?: { ciphertext: string, nonce: string, associated_data?: string } }
        const r = msg.resource
        if (!r) return null
        const buf = Buffer.from(r.ciphertext, 'base64')
        const decipher = createDecipheriv('aes-256-gcm', Buffer.from(cfg.apiV3Key, 'utf8'), Buffer.from(r.nonce, 'utf8'))
        decipher.setAuthTag(buf.subarray(buf.length - 16))
        if (r.associated_data) decipher.setAAD(Buffer.from(r.associated_data, 'utf8'))
        const plain = Buffer.concat([decipher.update(buf.subarray(0, buf.length - 16)), decipher.final()]).toString('utf8')
        const tx = JSON.parse(plain) as { out_trade_no?: string }
        return tx.out_trade_no ? { orderNo: tx.out_trade_no } : null
      }
      catch {
        return null
      }
    },
  }
}

// 模拟实现：订单状态以本站数据库为准（模拟付款页直接把订单标记为已支付）。
const mockWechatPay: WechatPay = {
  async createNativeOrder(i) { return { codeUrl: i.mockPayUrl } },
  async queryOrder() { return { state: 'NOTPAY' } },
  async closeOrder() {},
  parseNotify() { return null },
}

export const wechatPay = defineIntegration<WechatPay>({
  id: 'wechatpay',
  label: '微信支付（会员续费）',
  env: ['WECHAT_PAY_APPID', 'WECHAT_PAY_MCHID', 'WECHAT_PAY_SERIAL_NO', 'WECHAT_PAY_PRIVATE_KEY', 'WECHAT_PAY_API_V3_KEY'],
  real: () => realWechatPay({
    appid: env('WECHAT_PAY_APPID')!,
    mchid: env('WECHAT_PAY_MCHID')!,
    serialNo: env('WECHAT_PAY_SERIAL_NO')!,
    privateKey: env('WECHAT_PAY_PRIVATE_KEY')!,
    apiV3Key: env('WECHAT_PAY_API_V3_KEY')!,
  }),
  mock: () => mockWechatPay,
})
