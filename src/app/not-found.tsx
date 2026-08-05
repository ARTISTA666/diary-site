import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <p className="text-5xl font-light text-muted">404</p>
      <p className="text-sm text-muted">这一页不存在，或者日记被删除了。</p>
      <Link href="/" className="text-sm underline underline-offset-4 hover:text-foreground">
        回到首页
      </Link>
    </div>
  );
}
