import "server-only";

import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";

import * as schema from "./schema";

/**
 * 数据库客户端（惰性单例）：
 * - 生产（配置了 DATABASE_URL）使用 Neon Serverless Postgres
 * - 本地开发使用 PGlite（WASM Postgres，持久化到 .data/ 目录），与生产同方言
 * 惰性初始化避免在构建阶段（无页面查询）加载 WASM。
 */
let dbInstance: ReturnType<typeof createDb> | null = null;

export function getDb() {
  if (!dbInstance) {
    dbInstance = createDb();
  }
  return dbInstance;
}

function createDb() {
  const url = process.env.DATABASE_URL;
  if (url) {
    const sql = neon(url);
    return drizzle({ client: sql, schema });
  }
  const client = new PGlite("./.data/diary-db");
  return drizzlePglite({ client, schema });
}

export { schema };

const CREATE_TABLE_SQL = sql`
  CREATE TABLE IF NOT EXISTS entries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text NOT NULL UNIQUE,
    title text NOT NULL,
    content text NOT NULL,
    mood text,
    tags text[],
    entry_date date NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )
`;

let initPromise: Promise<unknown> | null = null;

/** 幂等建表：首次调用执行，之后复用（部署时无需手动迁移）。 */
export function ensureSchema(): Promise<unknown> {
  if (!initPromise) {
    initPromise = getDb()
      .execute(CREATE_TABLE_SQL)
      .catch((err) => {
        initPromise = null;
        throw err;
      });
  }
  return initPromise;
}
