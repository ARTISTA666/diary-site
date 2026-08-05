import "server-only";

import { asc, desc, eq, gt, lt, sql } from "drizzle-orm";
import { getDb, ensureSchema, schema } from "./db";

export type { Entry, NewEntry } from "./db/schema";

/** 生成当天唯一 slug：YYYY-MM-DD，同日已存在则追加 -2、-3… */
export async function uniqueSlugFor(date: string): Promise<string> {
  await ensureSchema();
  const db = getDb();
  let slug = date;
  let n = 2;
  while (true) {
    const existing = await db
      .select({ slug: schema.entries.slug })
      .from(schema.entries)
      .where(eq(schema.entries.slug, slug))
      .limit(1);
    if (existing.length === 0) return slug;
    slug = `${date}-${n++}`;
  }
}

export async function getEntries() {
  await ensureSchema();
  const db = getDb();
  return db
    .select()
    .from(schema.entries)
    .orderBy(desc(schema.entries.entryDate));
}

/** 按年月获取有日记的日期集合（用于日历视图）。 */
export async function getDatesByMonth(year: number, month: number) {
  await ensureSchema();
  const db = getDb();
  const prefix = `${year}-${String(month).padStart(2, "0")}`;
  const results = await db
    .select({ entryDate: schema.entries.entryDate })
    .from(schema.entries)
    .where(
      sql`${schema.entries.entryDate}::text like ${`${prefix}%`}`,
    )
    .orderBy(asc(schema.entries.entryDate));
  return results.map((r) => r.entryDate);
}

export async function getEntryBySlug(slug: string) {
  await ensureSchema();
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.entries)
    .where(eq(schema.entries.slug, slug))
    .limit(1);
  return rows[0] ?? null;
}

export async function getEntryById(id: string) {
  await ensureSchema();
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.entries)
    .where(eq(schema.entries.id, id))
    .limit(1);
  return rows[0] ?? null;
}

/** 上一篇 / 下一篇（按日期排序）。 */
export async function getAdjacentEntries(date: string) {
  await ensureSchema();
  const db = getDb();
  const prev = await db
    .select()
    .from(schema.entries)
    .where(lt(schema.entries.entryDate, date))
    .orderBy(desc(schema.entries.entryDate))
    .limit(1);
  const next = await db
    .select()
    .from(schema.entries)
    .where(gt(schema.entries.entryDate, date))
    .orderBy(asc(schema.entries.entryDate))
    .limit(1);
  return { prev: prev[0] ?? null, next: next[0] ?? null };
}

export async function createEntry(data: {
  title: string;
  content: string;
  entryDate: string;
  mood?: string | null;
  tags?: string[] | null;
}) {
  await ensureSchema();
  const db = getDb();
  const slug = await uniqueSlugFor(data.entryDate);
  const rows = await db
    .insert(schema.entries)
    .values({ ...data, slug, tags: data.tags ?? null })
    .returning();
  return rows[0];
}

export async function updateEntry(
  id: string,
  data: Partial<{
    title: string;
    content: string;
    entryDate: string;
    mood: string | null;
    tags: string[] | null;
  }>,
) {
  await ensureSchema();
  const db = getDb();
  const rows = await db
    .update(schema.entries)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(schema.entries.id, id))
    .returning();
  return rows[0] ?? null;
}

export async function deleteEntry(id: string) {
  await ensureSchema();
  const db = getDb();
  await db.delete(schema.entries).where(eq(schema.entries.id, id));
}
