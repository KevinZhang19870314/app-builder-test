// 页面内容（可改）。
//
// 用户说「改标题」「加一条卖点」「换价格」时，绝大多数情况只需要改这个文件。
// 规则：
// - 全部用假数据，但要像真的：具体的数字、具体的场景，不要 lorem ipsum。
// - 不写真实的公司名、人名、手机号、金额以外的敏感信息。
// - 图标名只能用 icons.ts 里登记过的名字。

import type { IconName } from '../icons'

export interface NavItem { label: string, href: string }
export interface Feature { icon: IconName, title: string, description: string }
export interface Step { title: string, description: string }
export interface Stat { value: string, label: string }
export interface Plan {
  name: string
  price: string
  unit: string
  description: string
  features: string[]
  cta: string
  highlighted?: boolean
}
export interface Testimonial { quote: string, name: string, role: string }
export interface Faq { question: string, answer: string }

export const site = {
  brand: {
    name: 'Payflow',
    tagline: '跨境收款',
  },

  nav: [
    { label: '产品能力', href: '#features' },
    { label: '接入流程', href: '#steps' },
    { label: '价格', href: '#pricing' },
    { label: '常见问题', href: '#faq' },
  ] satisfies NavItem[],

  hero: {
    badge: '新上线 · 支持 40+ 币种实时结算',
    title: '让海外收款',
    highlight: '像国内转账一样简单',
    subtitle: '一个账户收齐全球 180 个国家的货款。费率透明，T+0 到账，财务对账自动完成。',
    primaryCta: '免费开户',
    secondaryCta: '预约演示',
    note: '无需开户费 · 5 分钟完成认证 · 随时可注销',
  },

  heroPanel: {
    title: '本月收款',
    amount: '$ 1,284,560.00',
    change: '+18.6%',
    bars: [42, 58, 50, 71, 64, 83, 77, 92],
    rows: [
      { label: '美元账户', value: '$ 862,300' },
      { label: '欧元账户', value: '€ 291,480' },
      { label: '英镑账户', value: '£ 98,750' },
    ],
  },

  logos: ['北辰电商', '远帆科技', '星图出海', '海川贸易', '云杉独立站', '启明供应链'],

  features: {
    eyebrow: '产品能力',
    title: '收款、换汇、提现，一个后台全部搞定',
    subtitle: '为出海卖家和服务商设计，把原来要跑三家机构的事情放在一处完成。',
    items: [
      { icon: 'globe', title: '全球本地账户', description: '一键开通美元、欧元、英镑等 12 个本地收款账户，买家按本地转账习惯付款。' },
      { icon: 'zap', title: 'T+0 极速到账', description: '工作日 16:00 前到账的款项当天可提现，资金周转不再等三五天。' },
      { icon: 'wallet', title: '透明低费率', description: '收款费率 0.3% 起，换汇按中间价加点，每一笔费用在账单里逐条列明。' },
      { icon: 'shield', title: '合规与风控', description: '持牌机构托管资金，交易全程加密，异常交易实时预警。' },
      { icon: 'layers', title: '自动对账', description: '收款、退款、手续费自动匹配订单，月底导出即可直接给财务。' },
      { icon: 'clock', title: '7×24 专属客服', description: '中文客服全天在线，大客户配备专属客户经理。' },
    ] satisfies Feature[],
  },

  steps: {
    eyebrow: '接入流程',
    title: '三步开始收款',
    items: [
      { title: '注册并完成认证', description: '上传营业执照与法人证件，最快 5 分钟审核通过。' },
      { title: '开通收款账户', description: '选择需要的币种，系统自动分配本地账户信息。' },
      { title: '分享账户，开始收款', description: '把账户信息发给买家或绑定到电商平台，款项实时入账。' },
    ] satisfies Step[],
  },

  stats: [
    { value: '30,000+', label: '服务企业' },
    { value: '180', label: '覆盖国家和地区' },
    { value: '$ 42 亿', label: '年处理交易额' },
    { value: '99.99%', label: '系统可用性' },
  ] satisfies Stat[],

  pricing: {
    eyebrow: '价格',
    title: '按需选择，没有隐藏费用',
    subtitle: '所有方案都包含全球收款账户与自动对账。',
    plans: [
      {
        name: '入门版',
        price: '0',
        unit: '元/月',
        description: '适合刚开始出海的小团队',
        features: ['3 个币种收款账户', '收款费率 0.6%', '标准到账 T+1', '邮件客服'],
        cta: '免费开始',
      },
      {
        name: '专业版',
        price: '299',
        unit: '元/月',
        description: '适合稳定出单的成长型卖家',
        features: ['12 个币种收款账户', '收款费率 0.3%', 'T+0 极速到账', '自动对账与报表', '7×24 在线客服'],
        cta: '开始 14 天试用',
        highlighted: true,
      },
      {
        name: '企业版',
        price: '定制',
        unit: '',
        description: '适合年收款千万美元以上的企业',
        features: ['不限币种与账户数', '阶梯费率', 'API 与 ERP 对接', '专属客户经理'],
        cta: '联系销售',
      },
    ] satisfies Plan[],
  },

  testimonials: {
    eyebrow: '客户评价',
    title: '他们已经用 Payflow 收款',
    items: [
      { quote: '以前一笔美金要等四天才能提现，现在当天就能结汇，备货节奏快了很多。', name: '陈先生', role: '家居类独立站创始人' },
      { quote: '对账从每月两天缩短到半小时，财务终于不用加班了。', name: '林女士', role: '跨境电商公司财务总监' },
      { quote: '费率每一笔都写得清清楚楚，这是我们换过来的主要原因。', name: '赵先生', role: '外贸工厂负责人' },
    ] satisfies Testimonial[],
  },

  faq: {
    eyebrow: '常见问题',
    title: '你可能想知道',
    items: [
      { question: '开户需要准备哪些材料？', answer: '中国大陆企业需要营业执照、法人身份证，以及一份近期的经营场景说明（例如店铺链接）。' },
      { question: '资金安全如何保障？', answer: '客户资金存放在持牌合作银行的独立托管账户中，与公司自有资金完全隔离。' },
      { question: '支持哪些电商平台？', answer: '支持主流跨境电商平台与独立站，绑定后平台回款可直接进入你的收款账户。' },
      { question: '提现到国内账户要多久？', answer: '专业版及以上在工作日 16:00 前发起的提现当天到账，其余情况下一个工作日到账。' },
      { question: '可以随时取消吗？', answer: '可以。账户余额提现完成后即可在线注销，不收取任何注销费用。' },
    ] satisfies Faq[],
  },

  cta: {
    title: '今天开户，明天就能收到第一笔海外货款',
    subtitle: '注册只需 5 分钟，入门版永久免费。',
    primaryCta: '免费开户',
    secondaryCta: '和顾问聊聊',
  },

  footer: {
    note: '本页面为演示用途，所展示的公司、数据与评价均为虚构。',
    columns: [
      { title: '产品', links: ['全球收款', '换汇', '提现', 'API'] },
      { title: '公司', links: ['关于我们', '加入我们', '新闻'] },
      { title: '支持', links: ['帮助中心', '服务状态', '联系我们'] },
    ],
    copyright: '© 2026 Payflow（演示）',
  },
}
