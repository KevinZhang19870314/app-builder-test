// 应用的名称与文案（可改）。全部用假数据，但要像真的。
export const site = {
  brand: {
    name: '燃力健身',
    tagline: '会员与课程管理',
    description: '燃力健身门店的会员、课程表与预约签到管理系统（演示）。',
  },
  // 登录页提示的演示账号；种子数据里的账号与这里一致（src/data/seed.ts）。
  demoAccounts: [
    { email: 'admin@demo.local', password: 'demo1234', role: '店长', name: '林店长', admin: true },
    { email: 'front@demo.local', password: 'demo1234', role: '前台', name: '前台小周', admin: false },
  ],
}
