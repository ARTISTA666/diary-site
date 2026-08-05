import type { MetadataRoute } from "next";
import { getEntries } from "@/lib/entries";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await getEntries();
  const base = SITE.url.replace(/\/$/, "");

  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/calendar`, changeFrequency: "daily", priority: 0.6 },
  ];

  for (const entry of entries) {
    pages.push({
      url: `${base}/diary/${entry.slug}`,
      lastModified: entry.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return pages;
}
