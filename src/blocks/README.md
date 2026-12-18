# 积木目录（锁定）

积木都是只接收数据的组件，**直接 import 使用**。参数满足不了需求时，把文件复制到 `src/features/` 再改，不要改这里。

## 官网类（`@/blocks/marketing/...`）

| 积木 | 文件 | 用途 |
| --- | --- | --- |
| `SiteHeader` | `site-header` | 顶部导航（手机端自动收进抽屉） |
| `Hero` | `hero` | 首屏：标题、说明、两个按钮，可选右侧产品示意面板 |
| `SectionHeading` | `section-heading` | 区块标题（小标签 + 大标题 + 说明） |
| `LogoCloud` | `sections` | 客户墙 |
| `FeatureGrid` | `sections` | 卖点网格（图标 + 标题 + 说明） |
| `Steps` | `sections` | 三步流程 |
| `StatBand` | `sections` | 一排关键数字 |
| `Pricing` | `sections` | 价格方案（可标一个推荐） |
| `Testimonials` | `sections` | 客户评价 |
| `Faq` | `sections` | 常见问题（折叠） |
| `CtaBanner` | `sections` | 页尾行动号召 |
| `SiteFooter` | `sections` | 页脚 |

用法示例：`templates/landing/src/app/page.tsx` 和 `templates/landing/src/data/site.ts`。

## 应用类（`@/blocks/app/...`）

| 积木 | 文件 | 用途 | 类型 |
| --- | --- | --- | --- |
| `StatCards` | `stat-cards` | 统计卡片（数字 + 涨跌） | 服务端 |
| `TrendChart` | `trend-chart` | 趋势面积图（多条线） | 客户端 |
| `Kanban` | `kanban` | 看板，拖动卡片改状态（`onMove` 传 Server Action） | 客户端 |
| `Timeline` | `timeline` | 时间线（动态、物流、审批） | 服务端 |
| `DetailList` | `detail-list` | 详情信息（两列「标签：值」） | 服务端 |
| `FileUpload` | `file-upload` | 文件上传（先开启 `src/kit/uploads.ts` 里的接口） | 客户端 |
| `AiChat` | `ai-chat` | AI 对话（流式输出，配合 `/api/chat`） | 客户端 |
| `CheckoutCard` | `checkout-card` | 收银台（订单摘要 + 支付按钮，配合支付集成） | 服务端 |

用法示例：`src/app/(app)/` 下的 `dashboard`、`board`、`assistant`、`checkout`（`app` 模板）。

## 管理页骨架（`@/kit/...`）

| 组件 | 用途 |
| --- | --- |
| `AppShell`（`@/kit/shell/app-shell`） | 侧边栏 + 顶栏外壳，在 `src/app/(app)/layout.tsx` 里用 |
| `PageHeader`（`@/kit/shell/page-header`） | 页面标题区 |
| `EntityTable` / `EntityForm`（`@/kit/crud/...`） | 按字段描述生成的列表与表单，由 `npm run gen:entity` 生成的页面使用 |
