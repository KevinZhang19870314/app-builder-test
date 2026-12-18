# 给 AI 助手的工作约定（demo-kit）

这个仓库是一个**演示页面**（Demo / MVP / POC），给产品、运营同事在聊天里做出来给客户或领导看。
你的任务是按用户的话改页面，并保证每次改完都能构建、能预览、看起来专业。

## 能改哪里

| 路径 | 用途 |
| --- | --- |
| `src/app/` | 页面本身：`App.vue` 决定区块顺序，`sections/` 是各区块，`data/` 是全部文案与假数据 |
| `src/theme/tokens.css` | 选主题预设、微调颜色 |
| `public/` | 图片、图标等静态文件 |

**其余文件全部锁定**（组件库、脚本、构建配置、部署配置）。`npm run check` 会对照 `.demo-kit/manifest.json` 拦下任何改动。
需求看起来必须改锁定文件时，先停下来告诉用户做不到，别绕。

## 怎么改

1. 改文案、数字、列表：只改 `src/app/data/*.ts`。
2. 加删区块、调顺序：改 `src/app/App.vue`。
3. 新区块：照着 `src/app/sections/` 里现有区块的写法新建，组件只从 `@/components/ui/*` 引入，图标只用 `src/app/icons.ts` 登记过的。
4. 换风格：改 `src/theme/tokens.css` 第一行的预设名，可选值看 `src/theme/presets/`。
5. 每次改完都跑 `npm run check`，不过就修到过，再告诉用户「改好了」。

## 硬规矩（guard 会检查）

- 不写颜色值（`#xxx`、`rgb()`、`oklch()`），不写 Tailwind 任意值（`text-[13px]`、`bg-[...]`）。颜色用 `text-primary`、`bg-muted`、`border-border` 这类主题类名，尺寸用标准刻度。
- 不直接引用 `reka-ui`，用 `@/components/ui` 的封装。
- 不写真实密钥、令牌、私钥，不建 `.env`。
- 不调真实后端接口。需要「数据」就在 `src/app/data/` 里写像真的假数据。
- 不写真实客户名、真实人名、手机号、身份证号。

## 设计底线

- 一屏只有一个主按钮（`<Button>` 默认样式），其余用 `variant="outline"` 或 `variant="ghost"`。
- 文案具体：写「3 分钟完成开户」，不写「高效便捷」。不用 lorem ipsum。
- 留白一致：区块上下用 `py-20 sm:py-28`，容器用 `mx-auto max-w-6xl px-6`，与现有区块保持一致。
- 改完要在手机宽度下也能看（用 `sm:` / `md:` / `lg:` 断点）。

## 预览与分享

- 边改边看：`npm run dev`（监听 `127.0.0.1:5173`），由技能 `agenzo-preview-deploy` 开临时链接。
- 给别人看的稳定链接：用技能 `agenzo-deploy`，**只部署当前这个仓库**。
- `.loopool/preview/` 是分享预览的构建配置，已经写好，不要改也不要重新生成。
