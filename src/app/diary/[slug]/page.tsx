import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdjacentEntries, getEntryBySlug } from "@/lib/entries";
import { formatDate } from "@/lib/dates";
import { Markdown } from "@/components/markdown";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getEntryBySlug(slug);
  if (!entry) return { title: "未找到" };
  return {
    title: entry.title,
    description: `${formatDate(entry.entryDate)} · ${SITE.name}`,
  };
}

export default async function DiaryPage({ params }: Props) {
  const { slug } = await params;
  const entry = await getEntryBySlug(slug);
  if (!entry) notFound();

  const { prev, next } = await getAdjacentEntries(entry.entryDate);

  return (
    <article className="space-y-8">
      <header className="space-y-3">
        <div className="flex items-baseline gap-3">
          <time
            dateTime={entry.entryDate}
            className="text-sm tabular-nums text-muted"
          >
            {formatDate(entry.entryDate)}
          </time>
          {entry.mood && (
            <span className="text-sm" aria-label="心情">
              {entry.mood}
            </span>
          )}
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">
          {entry.title}
        </h1>
        {entry.tags && entry.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {entry.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </header>

      <div className="border-t border-border pt-8">
        <Markdown content={entry.content} />
      </div>

      <nav className="flex items-center justify-between border-t border-border pt-6 text-sm">
        {prev ? (
          <Link href={`/diary/${prev.slug}`} className="text-muted hover:text-foreground">
            ← {formatDate(prev.entryDate)} · {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/diary/${next.slug}`} className="text-muted hover:text-foreground">
            {formatDate(next.entryDate)} · {next.title} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}
