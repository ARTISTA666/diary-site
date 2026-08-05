import { pgTable, uuid, text, date, timestamp } from "drizzle-orm/pg-core";

/** 日记条目表：一篇日记对应一天，slug 为日期。 */
export const entries = pgTable("entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  /** Markdown 正文 */
  content: text("content").notNull(),
  /** 心情（emoji 或短词，可空） */
  mood: text("mood"),
  /** 标签 */
  tags: text("tags").array(),
  /** 日记所属日期 YYYY-MM-DD */
  entryDate: date("entry_date").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Entry = typeof entries.$inferSelect;
export type NewEntry = typeof entries.$inferInsert;
