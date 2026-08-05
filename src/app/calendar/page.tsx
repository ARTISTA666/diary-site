import type { Metadata } from "next";
import Link from "next/link";
import { getDatesByMonth } from "@/lib/entries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "日历" };

interface Props {
  searchParams: Promise<{ year?: string; month?: string }>;
}

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

export default async function CalendarPage({ searchParams }: Props) {
  const sp = await searchParams;
  const now = new Date();
  let year = Number(sp.year ?? now.getFullYear());
  let month = Number(sp.month ?? now.getMonth() + 1);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    year = now.getFullYear();
    month = now.getMonth() + 1;
  }

  const dates = new Set(await getDatesByMonth(year, month));

  // 构建当月网格：从 1 号所在周的周一开始
  const first = new Date(year, month - 1, 1);
  const startOffset = (first.getDay() + 6) % 7; // 周一为 0
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const prevMonth = month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
  const nextMonth = month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight">日历</h1>
          <p className="text-sm text-muted">
            {dates.size > 0 ? `本月有 ${dates.size} 天写了日记。` : "本月还没有日记。"}
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm text-muted">
          <Link href={`/calendar?year=${prevMonth.year}&month=${prevMonth.month}`} className="hover:text-foreground">
            ←
          </Link>
          <span className="tabular-nums">
            {year}年{month}月
          </span>
          <Link href={`/calendar?year=${nextMonth.year}&month=${nextMonth.month}`} className="hover:text-foreground">
            →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-md border border-border bg-border">
        {WEEKDAYS.map((w) => (
          <div key={w} className="bg-background py-2 text-center text-xs text-muted">
            {w}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`e-${i}`} className="bg-background aspect-square" />;
          const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const has = dates.has(iso);
          return (
            <div key={iso} className="bg-background flex aspect-square items-center justify-center">
              {has ? (
                <Link
                  href={`/diary/${iso}`}
                  className="flex h-full w-full items-center justify-center text-sm font-medium text-foreground hover:bg-border/60"
                >
                  <span className="relative flex h-8 w-8 items-center justify-center rounded-full">
                    {day}
                    <span className="absolute bottom-1 h-1 w-1 rounded-full bg-foreground" />
                  </span>
                </Link>
              ) : (
                <span className="text-sm text-muted/60">{day}</span>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-muted">有圆点的日期表示当天有日记，点击查看。</p>
    </div>
  );
}
