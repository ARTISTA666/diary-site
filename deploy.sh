#!/usr/bin/env bash
# 一键部署脚本：Vercel 创建项目 + 配置环境变量 + 生产部署
# 用法：VERCEL_TOKEN=xxx ./deploy.sh
set -euo pipefail

if [[ -z "${VERCEL_TOKEN:-}" ]]; then
  echo "错误：请设置 VERCEL_TOKEN 环境变量"
  exit 1
fi

cd "$(dirname "$0")"

echo "1/4 登录并连接项目..."
npx --yes vercel@latest link --yes --token "$VERCEL_TOKEN" >/dev/null 2>&1 || true

echo "2/4 配置环境变量..."
add_env() {
  local key="$1" value="$2" env="$3"
  if [[ -n "$value" ]]; then
    npx --yes vercel@latest env add "$key" "$env" --token "$VERCEL_TOKEN" --yes <<< "$value" >/dev/null 2>&1 || true
    echo "  - $key ($env) ✓"
  fi
}
add_env ADMIN_PASSWORD "${ADMIN_PASSWORD:-}" production
add_env DATABASE_URL "${DATABASE_URL:-}" production
add_env AUTH_SECRET "${AUTH_SECRET:-}" production
add_env SITE_NAME "${SITE_NAME:-}" production
add_env SITE_DESC "${SITE_DESC:-}" production

echo "3/4 构建并部署生产环境..."
npx --yes vercel@latest deploy --prod --yes --token "$VERCEL_TOKEN"

echo "4/4 完成！"
