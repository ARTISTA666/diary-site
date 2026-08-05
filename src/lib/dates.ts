/** 将 YYYY-MM-DD 格式化为「2026年8月5日」。 */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}年${m}月${d}日`;
}

/** 将 YYYY-MM-DD 格式化为「2026-08-05」。 */
export function isoDate(iso: string): string {
  return iso;
}

/** 本地时区的今天 YYYY-MM-DD。 */
export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** 将 Date 转换为本地 YYYY-MM-DD。 */
export function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
