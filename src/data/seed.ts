// 种子数据（可改）：数据库第一次启动时自动写入一次。
// 改了种子想重新灌：本地删掉 .demo-kit/pgdata 后重启 npm run dev。
import type { Db } from '@/kit/db'
import { hashPassword } from '@/kit/auth'
import { kitUsers } from '@/kit/schema'
import { customers, tickets } from '@/server/db/schema'
import { site } from './site'

export async function seed(db: Db) {
  const names: Record<string, string> = { 'admin@demo.local': '周敏', 'sales@demo.local': '陈立' }
  for (const a of site.demoAccounts) {
    await db.insert(kitUsers).values({
      email: a.email,
      name: names[a.email] ?? a.email.split('@')[0],
      role: a.role === '管理员' ? 'admin' : 'member',
      passwordHash: await hashPassword(a.password),
    }).onConflictDoNothing()
  }

  await db.insert(customers).values([
    { name: '北辰家居旗舰店', company: '杭州北辰家居有限公司', contact: '王经理', phone: '0571-8888 1024', email: 'wang@beichen.example', level: 'vip', amount: '286400.00', since: '2025-03-12', note: '年框客户，Q4 有扩品类意向。' },
    { name: '远帆科技', company: '深圳远帆科技有限公司', contact: '李工', phone: '0755-2666 3310', email: 'li@yuanfan.example', level: 'normal', amount: '48200.50', since: '2025-08-01' },
    { name: '星图出海', company: '上海星图跨境电商', contact: '赵总', phone: '021-6123 7788', email: 'zhao@xingtu.example', level: 'vip', amount: '512980.00', since: '2024-11-20', note: '多店铺，关注对账效率。' },
    { name: '海川贸易', company: '宁波海川进出口', contact: '孙女士', phone: '0574-8760 1199', email: 'sun@haichuan.example', level: 'normal', amount: '96350.00', since: '2025-05-18' },
    { name: '云杉独立站', company: '成都云杉网络科技', contact: '周先生', phone: '028-8555 4021', email: 'zhou@yunshan.example', level: 'potential', amount: '0.00', since: '2026-10-09', note: '试用中，下周回访。' },
    { name: '启明供应链', company: '苏州启明供应链管理', contact: '吴经理', phone: '0512-6290 7731', email: 'wu@qiming.example', level: 'normal', amount: '131700.00', since: '2025-01-06' },
    { name: '青禾母婴', company: '广州青禾贸易', contact: '郑女士', phone: '020-3866 2045', email: 'zheng@qinghe.example', level: 'potential', amount: '0.00', since: '2026-11-21' },
    { name: '鲸落户外', company: '厦门鲸落户外用品', contact: '黄先生', phone: '0592-5120 6688', email: 'huang@jingluo.example', level: 'vip', amount: '378020.00', since: '2024-09-15' },
  ])

  await db.insert(tickets).values([
    { title: '批量导入订单时报格式错误', customer: '星图出海', status: 'todo', priority: 'high', assignee: '陈立', due: '2026-12-20', detail: '客户反馈 CSV 第 3 列日期格式不识别。' },
    { title: '开通欧元收款账户', customer: '北辰家居旗舰店', status: 'doing', priority: 'medium', assignee: '周敏', due: '2026-12-22' },
    { title: '月度对账单与银行流水差 12.30 元', customer: '海川贸易', status: 'review', priority: 'high', assignee: '陈立', due: '2026-12-19' },
    { title: '新增子账号权限', customer: '鲸落户外', status: 'done', priority: 'low', assignee: '周敏', due: '2026-12-15' },
    { title: '试用账号延期两周', customer: '云杉独立站', status: 'todo', priority: 'low', assignee: '陈立', due: '2026-12-26' },
    { title: 'API 回调地址变更', customer: '远帆科技', status: 'doing', priority: 'medium', assignee: '周敏', due: '2026-12-21' },
  ])
}
