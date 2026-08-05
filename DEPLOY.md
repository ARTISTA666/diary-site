# 部署指南（免费方案：GitHub + Neon + Vercel）

> 全程免费：GitHub 免费仓库、Neon 免费数据库（0.5GB）、Vercel Hobby 免费托管。
> 完成后你的日记网站会有一个公网地址（`https://xxx.vercel.app`），任何人可访问。

---

## 第 1 步：把代码推到 GitHub

1. 打开 https://github.com/new
   - Repository name 填 `diary-site`（或任意名字）
   - 保持 **Public**（私有也可以，不影响部署）
   - 不要勾选 "Add a README"（避免冲突），直接 **Create repository**
2. 在本机项目目录执行（把 `<你的用户名>` 换成你的 GitHub 用户名）：

```bash
cd /Users/yusong/.reasonix/global-workspace/diary-site
git remote add origin https://github.com/<你的用户名>/diary-site.git
git branch -M main
git push -u origin main
```

> 提示：如果本机没有配置 GitHub 凭据，push 时会要求输入用户名和 Personal Access Token
> （GitHub → Settings → Developer settings → Personal access tokens → 生成一个有 `repo` 权限的 token）。

---

## 第 2 步：创建免费数据库（Neon）

1. 打开 https://neon.tech 注册（支持 GitHub 一键登录），选 **Free** 计划（无需信用卡）
2. 创建项目：
   - Project name：`diary`
   - Region 选离你近的（如 Singapore / Tokyo）
   - 点 **Create Project**
3. 创建完成后，在项目 **Overview** 页找到连接串（Connection string）：
   - 复制 `DATABASE_URL`（`postgresql://...` 开头的完整字符串）
   - **注意保存**，它只在创建后显示一次（也可以随时在 Dashboard 里复制）

> Neon 免费层：0.5GB 存储，每月 190 小时计算时长，对个人日记完全够用。

---

## 第 3 步：部署到 Vercel

1. 打开 https://vercel.com 注册（推荐用 GitHub 账号登录，这样可以直接导入仓库）
2. 点 **Add New… → Project**
3. 选择 `diary-site` 仓库 → **Import**
4. 在环境变量（Environment Variables）里添加：

| Key | Value |
| --- | --- |
| `ADMIN_PASSWORD` | 你的管理密码（**务必用强密码**，如 `8C#k2mQ!pL9x`） |
| `DATABASE_URL` | 第 2 步复制的 Neon 连接串 |
| `AUTH_SECRET` | 随便一串随机字符（可用下面命令生成） |
| `NEXT_PUBLIC_SITE_URL` | 暂不填，部署后填正式地址（见第 4 步） |

> 生成随机 AUTH_SECRET：
> ```bash
> openssl rand -base64 32
> ```

5. 点 **Deploy**，等待 1-2 分钟。

---

## 第 4 步：验证与完善

1. 部署完成后 Vercel 会给你一个地址：`https://<项目名>-<随机串>.vercel.app`
2. 打开首页，应能看到空日记状态（或示例数据）
3. 打开 `https://<你的地址>/admin`，输入 `ADMIN_PASSWORD` 登录 → 点「写日记」发一篇试试
4. （推荐）把正式地址填回环境变量：
   - Vercel → Project → Settings → Environment Variables → 添加 `NEXT_PUBLIC_SITE_URL=https://<你的地址>`
   - 保存后 **Redeploy**（Deployments → 最新一次 → ⋯ → Redeploy），RSS 里的链接才会指向正式域名
5. 可选：在 Vercel → Settings → Domains 绑定你自己的域名（需要域名，可忽略）

---

## 常见问题

**Q: 部署后打开页面报数据库错误？**
A: 检查 `DATABASE_URL` 是否正确配置且已 Redeploy。Neon 连接串在 Dashboard 可重新复制。

**Q: 忘记录 Neon 连接串了？**
A: Neon Dashboard → 你的项目 → Overview → Connection string → 复制（密码已脱敏，需点 "Reveal"）。

**Q: 改了代码怎么更新？**
A: 本地 `git push` 到 GitHub，Vercel 会自动重新部署（默认监听 main 分支）。

**Q: 数据会丢吗？**
A: 数据在 Neon（云端 Postgres），本地 `.data/` 只是开发用，与生产无关。建议定期在
Neon 控制台用 "Branching / Time Travel" 备份。

**Q: 本地开发环境变量？**
A: 本地只需 `ADMIN_PASSWORD`（见 `.env.example`），数据库自动用 PGlite，无需安装任何东西。
