import { getEntries } from "@/lib/entries";
import { SITE } from "@/lib/site";
import { plainTextExcerpt } from "@/lib/markdown";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const entries = await getEntries();
  const base = SITE.url.replace(/\/$/, "");

  const items = entries
    .map((entry) => {
      const link = `${base}/diary/${entry.slug}`;
      const pubDate = new Date(`${entry.entryDate}T00:00:00+08:00`).toUTCString();
      return `    <item>
      <title>${escapeXml(entry.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(plainTextExcerpt(entry.content, 200))}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(SITE.name)}</title>
    <link>${base}</link>
    <description>${escapeXml(SITE.description)}</description>
    <language>zh-cn</language>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
