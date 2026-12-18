# 设计规范

目标是「像一家认真的公司做的产品」，不追求「炫」。拿不准时，照着现有页面和积木（`src/blocks/`）的写法做，它们就是标准答案。

## 1. 版式

- **官网区块**：容器 `mx-auto max-w-6xl px-6`，上下 `py-20 sm:py-28`；相邻区块用背景交替（`bg-background` / `bg-muted/40`）分隔，不画分割线。
- **管理页面**：内容区由外壳统一留白。每页顶部用 `PageHeader`（标题 + 一句说明 + 右侧操作），内容之间 `gap-6`。
- **卡片网格**：`grid gap-6 sm:grid-cols-2 lg:grid-cols-3`；数量不是 3 的倍数时改成 2 列或 4 列，不要留下孤零零的一张。
- 居中的文字段落加 `max-w-2xl`，一行不超过 40 个汉字。一个区块只讲一件事。

## 2. 字号与层级

| 用途 | 写法 |
| --- | --- |
| 首屏大标题 | `text-4xl sm:text-5xl font-semibold` |
| 区块标题 | `text-3xl sm:text-4xl font-semibold`（用 `SectionHeading`） |
| 页面标题 | `text-2xl font-semibold`（用 `PageHeader`） |
| 卡片标题 | `CardTitle`（默认 `text-base font-medium`） |
| 正文 | `text-base` / `text-sm` |
| 辅助说明 | `text-sm text-muted-foreground` |
| 标签 | `text-xs` |

- 字重不超过 `font-semibold`。一个区块最多三层：标题、正文、辅助。
- 数字用 `tabular-nums`。数据类数字要大（`text-3xl font-semibold`），下面配一行说明。

## 3. 颜色

- 只用主题类名：`bg-background` `bg-card` `bg-muted` `bg-primary` `text-foreground` `text-muted-foreground` `text-primary` `text-primary-foreground` `border-border` `text-destructive` `text-chart-1..5`，可以加透明度（`bg-primary/10`）。
- 主色只用来点睛：主按钮、图标底色、标题里的一个关键词、推荐套餐的边框。一屏里大面积主色最多一处。
- 换品牌色只改 `src/theme/tokens.css` 的 `--primary`（oklch），亮度 L 取 0.5–0.65，保证白字可读。常用色：
  - 蓝 `oklch(0.55 0.2 260)`
  - 绿 `oklch(0.6 0.15 155)`
  - 橙 `oklch(0.65 0.18 50)`
  - 紫 `oklch(0.55 0.2 290)`
  - 红 `oklch(0.58 0.2 25)`
- 深色风格用预设 `dark-tech`，不要在页面里手动反色。

## 4. 组件用法（都从 `@/components/ui/*` 引入）

- **Button**：一屏只有一个默认样式的主按钮。次要动作用 `variant="outline"`，导航和文字链接用 `variant="ghost"` 或 `variant="link"`，危险操作用 `variant="destructive"`。跳转用 `<Button asChild><Link href="…">…</Link></Button>`。图标放在文字后面时，给图标加 `data-icon="inline-end"`。
- **Card**：内部用 `CardHeader` / `CardTitle` / `CardDescription` / `CardContent` / `CardFooter`，不要自己写 padding。
- **表单**：用 `Field` / `FieldLabel` / `FieldError` 组合；业务对象的表单优先用生成器生成的 `EntityForm`。
- **Badge**：只放短标签（6 个字以内），也用来显示状态。
- **其它**：
  - 列表用 `Table`。
  - 弹窗用 `Dialog`，侧滑面板用 `Sheet`，标签页用 `Tabs`。
  - 加载中用 `Skeleton`，结果提示用 `toast`（`sonner`）。
- **图标**：用 `lucide-react`，行内 `size-4`、卡片 `size-5`，放在 `size-10 rounded-lg bg-primary/10 text-primary` 的小方块里。不要用 emoji 当图标。

## 5. 文案

- 具体胜过形容：写「3 分钟完成开户」「费率 0.3% 起」，不写「高效便捷」「一站式赋能」。
- 首屏标题说清给谁、解决什么，不超过 16 个字；下面用一句话说怎么做到。
- 按钮写动作：「免费开户」「新建订单」「立即支付」。不写「了解更多」「点击这里」。
- 空状态要说下一步：「还没有订单，点右上角新建一个」。
- 假数据要像真的：金额带两位小数，日期具体，人名写「陈先生」，不用真实公司名和人名。
- 全站口吻统一（「你」或「您」选一个），不用感叹号。

## 6. 手机端

- 先写单列，再用 `sm:` / `md:` / `lg:` 加列。
- 横排按钮写 `flex flex-col gap-3 sm:flex-row`。
- 不能出现横向滚动；宽表格放在 `Card` 里，由表格组件自带横向滚动。

## 7. 一眼就像 AI 做的（避免）

- 紫蓝渐变背景、渐变文字、到处发光的阴影。
- emoji 当图标，每个标题前都加图标。
- 所有内容都居中，卡片里的正文也居中。
- 「赋能」「助力」「打造」「全方位」「一站式」「无缝」这类空词，以及 lorem ipsum。
- 一屏里有两个以上的主色实心按钮。
- 随手加动画。需要动效时，只用 `transition-colors` 和悬停态。

## 8. 改完自查

对照第 7 节通读一遍页面，然后在手机宽度下看一遍。问自己：这个页面放在一家上市公司的官网或产品里，有哪一处会显得不对？
