import Link from "next/link";
import { getEntries } from "@/lib/entries";
import { formatDate } from "@/lib/dates";
import { plainTextExcerpt } from "@/lib/markdown";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const entries = await getEntries();

  return (
    <div className="space-y-12">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">日记</h1>
        <p className="text-sm text-muted">
          {entries.length > 0
            ? `共 ${entries.length} 篇，按日期倒序。`
            : "还没有日记。"}
        </p>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-md border border-dashed border-border py-16 text-center text-sm text-muted">
          空无一物。等第一篇日记吧。
        </div>
      ) : (
        <ol className="space-y-10">
          {entries.map((entry) => (
            <li key={entry.id} className="group">
              <Link href={`/diary/${entry.slug}`} className="no-underline">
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
                <h2 className="mt-1 text-lg font-medium text-foreground group-hover:underline">
                  {entry.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {plainTextExcerpt(entry.content)}
                </p>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
