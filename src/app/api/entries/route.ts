import { NextResponse } from "next/server";
import { z } from "zod";
import { createEntry } from "@/lib/entries";
import { isAdmin } from "@/lib/auth";

export const runtime = "nodejs";

const bodySchema = z.object({
  title: z.string().trim().min(1, "标题不能为空").max(200),
  content: z.string().trim().min(1, "内容不能为空"),
  entryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "日期格式应为 YYYY-MM-DD"),
  mood: z.string().trim().max(20).optional().nullable(),
  tags: z.array(z.string().trim().min(1).max(30)).max(20).optional().nullable(),
});

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "参数错误" },
      { status: 400 },
    );
  }
  const { title, content, entryDate, mood, tags } = parsed.data;
  const entry = await createEntry({
    title,
    content,
    entryDate,
    mood: mood || null,
    tags: tags ?? null,
  });
  return NextResponse.json({ entry }, { status: 201 });
}
