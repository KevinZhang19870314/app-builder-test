// 第三方集成入口（可改）。新写的集成在这里导出一次，「集成状态」页面和 /api/health 才能看到它。
export { ai } from './ai'
export { payment } from './payment'
export { wechatPay } from './wechatpay'
