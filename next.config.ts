import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite 依赖动态 import("fs") 读取 WASM/数据文件，且其 URL 参数
  // 在 Turbopack 打包环境下会失效；改为 Node 原生加载。
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
