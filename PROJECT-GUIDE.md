# 日记网站 · 项目汇总与操作手册

> 最后更新：2026-08-05
> 本文档是项目的总览与日常使用手册，请通读一遍后妥善保存。

---

## 一、注意事项

### 1.1 安全（重要）
- **管理密码**是本网站唯一的写入凭证，任何人知道它都可以写/改/删日记。
- 本仓库为 **Public（公开）**，文档中记录的密码任何访客都能看到。
- **强烈建议：** 上线后立即修改管理密码（方法见「三、管理密码」），修改后请同步更新本文档并重新推送。
- 管理接口均校验登录会话，公开访客只能阅读，无法写入。

### 1.2 环境与账号
- 本项目由 AI 助手在沙箱环境中开发与部署，沙箱网络只能访问 API 类域名（`api.github.com`、`api.vercel.com` 等），**无法直接打开 `*.vercel.app` 网站**——这不代表网站不可访问，用你自己的浏览器访问即可。
- 涉及的外部账号：GitHub（`ARTISTA666`）、Vercel（`artista666`）、Neon（免费 Postgres）。
- Vercel Token、Neon 连接串属于敏感信息，请勿提交到公开仓库。

### 1.3 数据
- 生产数据存储在 **Neon（云端 Postgres，免费层 0.5GB）**，与本地开发完全隔离。
- 本地开发数据在项目根目录 `.data/`（PGlite 文件数据库，已加入 `.gitignore`，不会上传）。
- 免费额度提醒：Neon 免费层每月 190 计算小时、0.5GB 存储；Vercel Hobby 免费层有函数调用次数限制（个人日记用量远低于限额）。若长期不用可暂停 Neon 计算以节省额度。
- **建议定期备份**：Neon 控制台 → Branches / Time Travel 可恢复历史数据。

### 1.4 技术提醒
- 数据库表在**首次访问时自动创建**（幂等建表），无需手动迁移。
- 修改 `DATABASE_URL` 或 `ADMIN_PASSWORD` 等环境变量后，必须在 Vercel 重新部署（Redeploy）才生效。
- 本沙箱中无法用普通 `git push`（`github.com` 被网络限制），推送代码需使用项目内脚本 `.scripts/push-via-api.py`（走 GitHub API）。在你自己的电脑上正常 `git push` 即可。

---

## 二、相关信息

### 2.1 站点信息
| 项目 | 值 |
| --- | --- |
| 网站地址 | https://diary-site-three.vercel.app |
| 管理后台 | https://diary-site-three.vercel.app/admin |
| GitHub 仓库 | https://github.com/ARTISTA666/diary-site |
| 站点名称 | 我的日记 |
| 站点描述 | 记录每一天。 |

### 2.2 技术架构
| 层 | 技术 |
| --- | --- |
| 前端 | Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · shadcn/ui 风格组件 |
| 后端 | Next.js Route Handlers / Server Components |
| 数据库 | PostgreSQL（生产 Neon / 本地 PGlite）· Drizzle ORM |
| 认证 | 管理密码 + JWT 签名 Cookie（jose） |
| 内容 | Markdown（react-markdown + GFM） |
| 部署 | Vercel（免费 Hobby） + Neon（免费 Postgres） |

### 2.3 功能清单
- 🗓️ 首页时间线：按日期倒序展示日记，含摘要预览与心情
- 📖 日记详情：Markdown 渲染、上一篇/下一篇导航
- 📅 日历视图：按月浏览，有日记的日期带圆点
- ✍️ 管理后台：密码登录，新建/编辑/删除日记，实时 Markdown 预览
- 📡 RSS 订阅（`/rss.xml`）与 sitemap（`/sitemap.xml`）
- 🎨 极简风格，浅色/深色自适应，自定义 favicon

### 2.4 项目结构（核心）
```
src/
  app/                     # 页面与 API 路由
    page.tsx               # 首页时间线
    diary/[slug]/          # 日记详情
    calendar/              # 日历视图
    admin/                 # 管理后台（登录 + 管理面板）
    api/auth/              # 登录/登出/会话状态
    api/entries/           # 日记创建/更新/删除
    rss.xml/ sitemap.ts    # RSS 与站点地图
  components/              # UI 组件（button/input 等）与管理面板
  lib/
    db/                    # Drizzle schema + 数据库客户端（Neon/PGlite 自动切换）
    auth.ts                # 会话认证
    entries.ts             # 数据访问
    markdown.ts            # 摘要提取
    dates.ts site.ts       # 工具与站点配置
deploy.sh                  # 一键部署脚本
.env.example               # 环境变量模板
DEPLOY.md                  # 部署指南
```

### 2.5 环境变量
| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `ADMIN_PASSWORD` | ✅ | 管理密码 |
| `DATABASE_URL` | 生产 ✅ | Neon Postgres 连接串（生产已配置） |
| `AUTH_SECRET` | 可选 | 会话签名密钥（生产已配置随机值） |
| `SITE_NAME` / `SITE_DESC` | 可选 | 站点名称/描述 |
| `NEXT_PUBLIC_SITE_URL` | 可选 | 站点根地址，缺省自动用 `VERCEL_URL` |

---

## 三、管理密码

- **当前管理密码：`Di@ry2026#xK9mQ`**
- ⚠️ 此密码已写入公开仓库，请**尽快修改**。

### 如何修改管理密码
1. 打开 Vercel → 项目 `diary-site` → **Settings → Environment Variables**
2. 找到 `ADMIN_PASSWORD`，更新为新密码（建议 12 位以上混合大小写、数字、符号）
3. 点击 **Save**，然后进入 **Deployments** → 最新一次部署 → ⋯ → **Redeploy**
4. 部署完成后新密码生效；请同时更新本文档并重新推送仓库

### 忘记密码怎么办
- 登录 Vercel 控制台，按上述方法直接重置 `ADMIN_PASSWORD` 并 Redeploy。

---

## 四、操作手册

### 4.1 写日记（日常操作）
1. 打开网站 → 右上角「**管理**」→ 输入管理密码登录
2. 点击「**写日记**」，填写：
   - **日期**：默认今天，可改（建议写当天）
   - **心情**：可选，如 🌤️ 😊 🎉
   - **标题**：一句话概括
   - **标签**：用逗号分隔，如 `生活, 工作`
   - **正文**：支持 Markdown，可点「预览」实时查看效果
3. 点击「**发布**」→ 回到首页即可看到新日记

### 4.2 常用 Markdown 语法
```markdown
## 小标题
**加粗** 和 *斜体*
- 列表项
1. 有序列表
> 引用一段话
`行内代码`
```代码块```
[链接文字](https://example.com)
![图片说明](图片地址)
```

### 4.3 编辑 / 删除日记
- 管理页 → 日记列表 → 点「**编辑**」修改后「保存修改」
- 点「**删除**」→ 确认后永久删除（**不可恢复**，请谨慎）

### 4.4 浏览功能
- **首页**：所有日记按日期倒序，点标题进入详情
- **详情页**：正文下方有上一篇/下一篇导航
- **日历**：顶部导航「日历」，有圆点的日期表示当天有日记，点击直达；← → 切换月份
- **RSS**：订阅 `https://diary-site-three.vercel.app/rss.xml`

### 4.5 本地开发（可选）
```bash
cd diary-site
npm install
cp .env.example .env.local   # 设置 ADMIN_PASSWORD
npm run dev                  # 打开 http://localhost:3000
```
- 本地数据库自动使用 PGlite（无需安装数据库），数据在 `.data/`
- 本地与生产数据相互独立

### 4.6 更新线上代码
1. 本地修改代码 → `git commit`
2. 推送：在你自己的电脑上 `git push origin main`；若在沙箱中，用 `python3 .scripts/push-via-api.py`
3. Vercel 检测到推送后自动构建部署（约 1 分钟）
4. 若修改了环境变量，需在 Vercel 手动 Redeploy

### 4.7 常见问题
| 问题 | 处理 |
| --- | --- |
| 登录提示密码错误 | 确认输入的是 Vercel 中 `ADMIN_PASSWORD` 的当前值 |
| 部署后页面报数据库错误 | 检查 `DATABASE_URL` 是否正确、是否已 Redeploy |
| 改了环境变量不生效 | 必须 Redeploy（Vercel → Deployments → ⋯ → Redeploy） |
| 想绑定自己的域名 | Vercel → Settings → Domains（需要你有域名） |
| 本地和线上数据不一样 | 正常现象，本地是 PGlite，线上是 Neon，互不影响 |
