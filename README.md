# 我的日记 · 极简个人日记网站

一个开源、极简的个人日记网站。公开浏览，作者凭管理密码写作。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 前端 | Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · shadcn/ui 风格组件 |
| 后端 | Next.js Server Actions / Route Handlers |
| 数据库 | PostgreSQL（生产 Neon / 本地 PGlite）· Drizzle ORM |
| 认证 | 管理密码 + JWT 签名 Cookie（jose） |
| 内容 | Markdown（react-markdown + GFM） |

## 功能

- 🗓️ 日记时间线：按日期倒序展示，摘要预览
- 📖 单篇详情：Markdown 渲染、上一篇/下一篇导航
- 📅 日历视图：按年月浏览，有日记的日期带圆点
- ✍️ 管理后台：密码登录，新建/编辑/删除日记，实时 Markdown 预览
- 📡 RSS 订阅、自定义站点名称与描述、浅色/深色自适应

## 本地开发

```bash
npm install
cp .env.example .env.local   # 设置 ADMIN_PASSWORD
npm run dev
```

本地数据库使用 [PGlite](https://github.com/electric-sql/pglite)（WASM 版 PostgreSQL），
数据持久化在 `.data/` 目录，与生产数据库同方言、零迁移配置（首次访问自动建表）。

## 免费部署（Vercel + Neon）

1. **代码托管**：把本仓库推送到你的 GitHub。
2. **数据库**：注册 [Neon](https://neon.tech)（免费），新建项目，复制连接串 `DATABASE_URL`。
3. **部署**：在 [Vercel](https://vercel.com) 导入该仓库（免费 Hobby 计划），配置环境变量后 Deploy。

### 环境变量

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `ADMIN_PASSWORD` | ✅ | 管理密码（写日记用），请设置强密码 |
| `DATABASE_URL` | ✅ 生产 | Neon Postgres 连接串 |
| `AUTH_SECRET` | 可选 | 会话签名密钥，不填则从 `ADMIN_PASSWORD` 派生 |
| `SITE_NAME` | 可选 | 站点名称，默认「我的日记」 |
| `SITE_DESC` | 可选 | 站点描述 |
| `NEXT_PUBLIC_SITE_URL` | 可选 | 站点根地址（RSS 用），生产建议设为正式域名 |

## 技术说明

- 数据层抽象：`src/lib/db/index.ts` 根据是否设置 `DATABASE_URL` 自动选择 Neon 或 PGlite。
- 建表幂等：`ensureSchema()` 首次调用自动 `CREATE TABLE IF NOT EXISTS`，无需手动迁移。
- 安全：管理接口全部校验会话；Markdown 由 react-markdown 渲染（默认不输出原始 HTML，防 XSS）。

## 开源致谢

本项目复用以下优秀开源项目/库：Next.js、Tailwind CSS、shadcn/ui（组件风格）、Drizzle ORM、
PGlite、Neon serverless driver、jose、react-markdown。功能设计参考了
[DailyTxT](https://github.com/PhiTux/DailyTxT) 与 [memos](https://github.com/usememos/memos)。
