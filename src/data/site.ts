// 应用的名称与文案（可改）。全部用假数据，但要像真的。
export const site = {
  brand: {
    name: '云桥 CRM',
    tagline: '客户与工单管理',
    description: '面向中小企业销售团队的客户管理系统（演示）。',
  },
  // 登录页提示的演示账号；种子数据里的账号与这里一致（src/data/seed.ts）。
  demoAccounts: [
    { email: 'admin@demo.local', password: 'demo1234', role: '管理员' },
    { email: 'sales@demo.local', password: 'demo1234', role: '销售' },
  ],
}
