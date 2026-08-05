// 站点配置（可被环境变量覆盖）
export const SITE = {
  name: process.env.SITE_NAME || "我的日记",
  description: process.env.SITE_DESC || "记录每一天。",
  /**
   * 站点根地址（RSS / metadataBase）。
   * 优先级：NEXT_PUBLIC_SITE_URL > VERCEL_URL（部署自动提供）> localhost。
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
} as const;
