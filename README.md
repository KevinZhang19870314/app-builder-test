# demo-kit

在 Loopool 聊天里做专业演示页面（Demo / MVP / POC）的脚手架。普通使用者不需要读这份文件：
在聊天里找「网页 Demo 助手」说出想要的页面即可，助手会把这个仓库的某个版本复制进你自己的仓库。

## 本地运行

```bash
npm install
npm run new            # 看有哪些模板和主题
npm run new -- landing brand-blue --force
npm run dev            # http://127.0.0.1:5173
npm run check          # 规则检查 + 类型检查 + 构建
```

## 结构

- `src/templates/<id>/`：模板（锁定）。`npm run new` 把它复制到 `src/app/`。
- `src/app/`：当前页面，使用者唯一要改的地方。
- `src/theme/presets/`：主题预设（锁定）；`src/theme/tokens.css` 选用哪一套（可改）。
- `src/components/ui/`：shadcn-vue 组件源码（锁定）。
- `scripts/guard.mjs`：规则检查，见 `AGENTS.md`。
- `.loopool/preview/`：Loopool 分享预览的构建配置。

## 维护者发版

1. 改完锁定文件后运行 `npm run manifest` 更新 `.demo-kit/manifest.json`，并更新 `.demo-kit/version`。
2. `npm run check` 通过后打 tag `vX.Y.Z`。技能按 tag 拉取，已发布的 tag 不要移动。

第三方许可见 `NOTICE`。
