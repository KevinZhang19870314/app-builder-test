# demo-kit

非研发同事在 Loopool 聊天里做 Demo、POC、MVP 的应用脚手架。它是一个完整应用（前端 + 后端 + 数据库），可以打成一个镜像。

**怎么用**：
1. fork 本仓库。
2. 在 Loopool 新建项目，把 fork 后的仓库登记进去。
3. 在聊天里 @「应用搭建助手」说你想做什么。

给 AI 和 agent 的完整说明见 [`AGENTS.md`](AGENTS.md)。

## 技术栈

Next.js 16（含 React 19）· shadcn/ui · Tailwind CSS 4 · Drizzle ORM · PostgreSQL 18

## 本地运行

```bash
npm ci
npm run dev      # http://127.0.0.1:5173 ，没有 DATABASE_URL 时自动启动内置 PostgreSQL 18
npm run check    # 规则检查 + 类型检查 + 生产构建
```

演示账号：`admin@demo.local` / `demo1234`

## 镜像

```bash
docker build -f docker/Dockerfile -t my-app .
docker run -p 3000:3000 -v appdata:/data my-app                                       # 内置数据库
docker run -p 3000:3000 -e DATABASE_URL=postgresql://user:pass@host:5432/db my-app    # 外部数据库
```

## 目录

| 路径 | 说明 |
| --- | --- |
| `src/app` `src/features` `src/server` `src/data` | 应用代码（可改） |
| `src/theme/tokens.css` `public/` `demo-kit.env.json` | 主题、静态资源、变量声明（可改） |
| `src/kit` | 数据库、登录、环境变量、集成、增删改查、外壳（锁定） |
| `src/blocks` | 积木（锁定，见 `src/blocks/README.md`） |
| `src/components/ui` | shadcn/ui 组件（锁定） |
| `templates/` | 起步模板 `app`、`landing`（锁定，`npm run new` 切换） |
| `scripts/` | dev、规则检查、生成器（锁定） |
| `docker/` `.loopool/preview/` | 镜像与分享预览配置（锁定） |
| `docs/` | 设计规范 |

## 维护者发版

1. 改完锁定文件后，同步模板：当前应用代码要成为模板时，把它复制回 `templates/<id>/`。
2. 更新 `.demo-kit/version`，运行 `npm run manifest`。
3. 两个模板都要验证：`npm run new -- <id> --force && npm run check`，再用 Docker 构建一次。
4. 打 tag `vX.Y.Z`。已发布的 tag 不要移动。

第三方许可见 `NOTICE`。
