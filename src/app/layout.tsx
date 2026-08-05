import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: SITE.name,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  metadataBase: new URL(SITE.url),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-dvh flex flex-col">
        <header className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 pt-10 pb-8">
          <Link
            href="/"
            className="text-base font-semibold tracking-tight text-foreground no-underline"
          >
            {SITE.name}
          </Link>
          <nav className="flex items-center gap-4 text-sm text-muted">
            <Link href="/" className="hover:text-foreground">
              日记
            </Link>
            <Link href="/calendar" className="hover:text-foreground">
              日历
            </Link>
            <Link href="/rss.xml" className="hover:text-foreground">
              RSS
            </Link>
            <Link href="/admin" className="hover:text-foreground">
              管理
            </Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-16">
          {children}
        </main>
        <footer className="border-t border-border">
          <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 py-6 text-xs text-muted">
            <span>{SITE.name}</span>
            <span>{SITE.description}</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
