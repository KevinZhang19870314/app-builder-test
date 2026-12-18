# AGENTS.md：demo-kit 使用说明（给 AI 助手和 agent）

这个仓库是 **demo-kit v2** 脚手架。使用者是产品、运营等非研发同事：他们 fork 本仓库，把 fork 登记到自己的 Loopool 项目，在聊天里 @「应用搭建助手」说需求。你的任务是按他们的话把应用做出来，并保证每次改完都能构建、能预览、看起来专业。

这里做的是**真实应用**，包括前端、后端和数据库。支付、短信、登录、第三方接口这类需求都能做：凭证一旦配好就走真实服务；还没配时自动降级为模拟实现，让演示照样跑通。**不要对用户说「这个做不了」**，先按下面「集成」一节的写法做出来。

技术栈：Next.js 16（含 React 19）、shadcn/ui、Tailwind CSS 4、Drizzle ORM、PostgreSQL 18。整个应用打成**一个镜像**。

---

## 1. 每次开工先做

1. 读完这份文件，再看 `docs/design.md`（设计规范）和 `src/blocks/README.md`（积木目录）。
2. 判断仓库状态：
   - 有 `.demo-kit/version`：是 demo-kit 仓库，按本文件干活。
   - 没有：告诉用户「请先在 GitHub 上 fork https://github.com/KevinZhang19870314/demo-kit ，把 fork 后的仓库登记到 Loopool 项目里再来」，不要动任何文件。
3. `npm ci`（第一次或依赖变了时）。
4. `npm run new` 看当前用的是哪个模板。

## 2. 能改哪里

| 路径 | 放什么 |
| --- | --- |
| `src/app/` | 页面和接口（Next.js App Router）。`(app)/` 下是需要登录的页面，`api/` 下是接口 |
| `src/features/` | 业务组件：从积木复制过来再改的、自己新写的 |
| `src/server/` | 后端：`db/schema.ts` 数据表、`db/migrations/` 迁移、`entities/` 业务对象、`integrations/` 第三方集成 |
| `src/data/` | 文案、假数据、种子数据（`seed.ts`） |
| `src/theme/tokens.css` | 选主题、微调颜色 |
| `public/` | 图片等静态文件 |
| `demo-kit.env.json` | 声明应用需要的环境变量 |

**其余全部锁定**：`src/components/ui`、`src/kit`、`src/blocks`、`src/styles`、`scripts`、`templates`、`docker`、`.loopool`、各种配置文件。`npm run check` 会对照 `.demo-kit/manifest.json` 拦下任何改动。锁定文件看起来必须改时，先停下来跟用户说明，不要绕过检查。

## 3. 怎么做需求（按这个顺序判断）

1. **选形态**（只在一开始做一次）：`npm run new -- <模板> [主题] --force`
   - `app` 管理应用（默认）：登录 + 侧边栏 + 列表/表单/看板。内部工具、管理后台、CRM、工单、审批、数据看板、带支付或 AI 的业务系统都选它。
   - `landing` 官网/落地页：营销展示，也可以加报名表这类后端。
   - 主题：`brand-blue`（金融、支付、企业服务）、`neutral`（中性商务）、`dark-tech`（AI、开发者工具）。
2. **找名词**：需求里的每个业务对象（客户、订单、商品、预约、报名……）用生成器建出来，见第 4 节。
3. **拼页面**：先从 `src/blocks/README.md` 里挑积木直接引用；积木的参数不够用时，把它复制到 `src/features/` 再改。
4. **接服务**：涉及第三方（支付、AI、短信、邮件、地图、对象存储……）时按第 6 节写集成。
5. **自己写**：前面都覆盖不到的才自己写，并遵守 `docs/design.md`。
6. **收尾**：`npm run check` 通过后，提交并推送当前分支，再告诉用户改好了，附上预览链接。

## 4. 业务对象：一条命令生成

```bash
npm run gen:entity -- <英文复数名> <中文名> <字段> [<字段> ...]
# 字段：名字:类型:中文标签[:required]
# 类型：text longtext int money bool date email phone enum(值=标签|值=标签)
npm run gen:entity -- orders 订单 orderNo:text:订单号:required customer:text:客户 \
  "status:enum(pending=待支付|paid=已支付|refunded=已退款):状态:required" total:money:金额 paidAt:date:支付日期
npm run db:generate   # 生成数据库迁移（必须做）
```

生成的内容：
- `src/server/db/schema.ts` 里的表。
- `src/server/entities/<名>.ts`：字段描述与增删改查。
- `src/app/(app)/<名>/` 下的列表、新建、编辑页和 actions。
- 左侧菜单项。

之后想改字段：先改 `schema.ts` 里的表，再改 `entities/<名>.ts` 里的 `fields`，最后跑 `npm run db:generate`。

- 数据表文件 `src/server/db/schema.ts` **只能用相对路径导入**，不能用 `@/`（drizzle-kit 不认）。
- 迁移在应用启动时自动执行，不需要手动连数据库。
- 改了种子数据想重新灌：本地删掉 `.demo-kit/pgdata` 再 `npm run dev`。

## 5. 后端写法速查

- 读写数据库：`const d = await db()`（`@/kit/db`），然后用 Drizzle：`d.select().from(orders).where(eq(orders.status, 'paid'))`。
- 页面默认是服务端组件，可以直接查库。要交互（点击、输入、拖拽）的部分单独做成 `'use client'` 组件，**数据由服务端页面通过 props 传进去**。客户端组件不能 import `@/server/*`、`@/kit/db`、`@/kit/env` 等服务端模块。
- 表单提交、按钮操作：用 Server Action（文件顶部 `'use server'`），开头先 `await requireUser()`。
- 对外接口：`src/app/api/<名>/route.ts`，导出 `GET` / `POST`。
- 登录：`requireUser()`（没登录跳 `/login`）、`requireUser('admin')`（限管理员）、`getUser()`。账号在 `kit_users` 表，演示账号在 `src/data/site.ts` 和 `seed.ts`。接企业 SSO 时，在 `src/server/` 里实现回调，最后调用 `startSession(userId)`。
- 文件上传：见 `src/kit/uploads.ts` 顶部说明（两个一行的路由文件），前端用 `@/blocks/app/file-upload`。

## 6. 环境变量、凭证与集成

- 变量先在 `demo-kit.env.json` 里声明（名字、是否必填、是否密钥、说明），代码里用 `env('名字')` 读取（`@/kit/env`，只能在服务端用）。**不要直接读 `process.env`**，也不要建 `.env` 文件。
- **变量的值由 Loopool 凭据管理注入**，代码和仓库里永远不写真实值。用户把密钥贴给你时：不要写进任何文件，提醒他放进 Loopool 的「凭据管理」，并告诉他变量名应该叫什么。
- `NEXT_PUBLIC_` 开头的变量会被打进浏览器代码，密钥绝不能这样命名。
- 第三方集成统一用 `defineIntegration`（`@/kit/integration`），一份代码两种实现：

```ts
// src/server/integrations/sms.ts
export const sms = defineIntegration({
  id: 'sms', label: '短信', env: ['SMS_ACCESS_KEY', 'SMS_SECRET'],
  real: () => aliyunSms(env('SMS_ACCESS_KEY')!, env('SMS_SECRET')!),   // 真实调用
  mock: () => ({ send: async () => ({ ok: true, code: '123456' }) }),  // 未配置时
})
// 再在 src/server/integrations/index.ts 里 export { sms } from './sms'
// 调用处：await sms().send(phone, text)；页面上用 sms.mode() 显示「真实 / 模拟」
```

- 现成例子：`src/server/integrations/ai.ts`（OpenAI 兼容大模型）、`payment.ts`（Stripe 支付）。
- 「集成状态」页面（`/integrations`）和 `/api/health` 会列出每个集成是真实还是模拟、缺哪些变量。
- 数据库也是同样的规则：配了 `DATABASE_URL` 就连外部库，没配就用内置 PostgreSQL 18。

## 7. 运行、预览、分享

| 场景 | 做法 |
| --- | --- |
| 本地开发 | `npm run dev`：先跑规则检查；没有 `DATABASE_URL` 时自动启动内置 PostgreSQL 18.7（PGlite，跑在 Node 进程里，不需要 root 特权；数据在 `.demo-kit/pgdata`）；Next 监听 **127.0.0.1:5173** |
| 聊天里实时预览 | 按技能 `agenzo-preview-deploy` 做，应用命令就是 `npm run dev`，端口 5173（隧道域名已在 `next.config.ts` 放行）。已在跑就复用，改代码会热更新。新隧道地址前 30 秒可能解析不到，等一等再自测 |
| 交付前检查 | `npm run check`：规则检查 + 类型检查 + 生产构建，必须通过 |
| 稳定分享链接 | 先提交并推送，再按技能 `agenzo-deploy` 发布，**只发布当前这个仓库**。`.loopool/preview/compose.yaml` 已写好（一个服务、端口 3000、数据卷 `/data`），**不要重新生成或修改** |
| 自己打镜像 | `docker build -f docker/Dockerfile -t my-app .`，然后 `docker run -p 3000:3000 -v appdata:/data my-app`。外部库用 `-e DATABASE_URL=...` |

## 8. 硬规矩（`npm run check` 会拦）

- 不写颜色值（`#xxx`、`rgb()`、`oklch()`），不写 Tailwind 任意值（`text-[13px]`、`bg-[...]`）。颜色用主题类名（`text-primary`、`bg-muted`、`text-muted-foreground`、`border-border`），尺寸用标准刻度。
- 不直接用 `radix-ui`，统一用 `@/components/ui/*`。
- 不读 `process.env`，不建 `.env`，不写密钥、令牌、私钥、带密码的连接串。
- 客户端组件不引用服务端模块。
- 必需文件不能删：`src/app/layout.tsx`、`src/app/api/health/route.ts`、`src/server/db/schema.ts`、`src/server/integrations/index.ts`、`src/data/seed.ts`、`demo-kit.env.json`。

## 9. 和用户说话

- 大白话，简体中文；不贴命令、路径、报错原文，除非用户问。
- 每次回复不超过 5 行：改了什么、预览链接（单独一行）。
- 需求含糊时，先按合理默认做出来给他看，再问要不要调，不要先连问一串。
- 用的是模拟实现时说一句：「现在是模拟××，在凭据管理里配好 ×× 后会自动切换成真实服务」。
- 数据全部用像真的假数据；不写真实客户名、人名、手机号、证件号。

## 10. git

- 每次改完、`npm run check` 通过后，提交并推送**当前分支**。提交说明用中文，例如 `feat: 新增订单管理`。
- 不强推，不改历史；分支由 Loopool 管理，不要自己切换或新建。
- 推送被拒（例如分支受保护）时，代码先留在本地提交里，停下来用一句话告诉用户原因，让用户决定怎么处理，不要自己绕过。

## 11. 同步上游更新

上游 demo-kit 发新版本时，在 fork 里执行：

```bash
git remote add upstream https://github.com/KevinZhang19870314/demo-kit.git   # 只需一次
git fetch upstream --tags
git merge v2.x.y   # 合并到目标版本的 tag
```

冲突只会出现在你改过的应用代码里，锁定文件以上游为准。合并后跑 `npm ci && npm run check`。
