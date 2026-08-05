import { NextResponse } from "next/server";
import { createSession, destroySession, isAdmin, verifyAdminPassword } from "@/lib/auth";

export const runtime = "nodejs";

/** 登录 */
export async function POST(req: Request) {
  if (await isAdmin()) {
    return NextResponse.json({ ok: true });
  }
  const body = (await req.json().catch(() => null)) as { password?: string } | null;
  const password = body?.password ?? "";
  if (!verifyAdminPassword(password)) {
    return NextResponse.json({ error: "密码错误" }, { status: 401 });
  }
  await createSession();
  return NextResponse.json({ ok: true });
}

/** 登出 */
export async function DELETE() {
  await destroySession();
  return NextResponse.json({ ok: true });
}

/** 会话状态 */
export async function GET() {
  return NextResponse.json({ admin: await isAdmin() });
}
