import { NextResponse } from "next/server";
import { z } from "zod";
import { deleteEntry, updateEntry } from "@/lib/entries";
import { isAdmin } from "@/lib/auth";

export const runtime = "nodejs";

interface Props {
  params: Promise<{ id: string }>;
}

const bodySchema = z.object({
  title: z.string().trim().min(1, "标题不能为空").max(200),
  content: z.string().trim().min(1, "内容不能为空"),
  entryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "日期格式应为 YYYY-MM-DD"),
  mood: z.string().trim().max(20).optional().nullable(),
  tags: z.array(z.string().trim().min(1).max(30)).max(20).optional().nullable(),
});

export async function PATCH(req: Request, { params }: Props) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }
  const { id } = await params;
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "参数错误" },
      { status: 400 },
    );
  }
  const { title, content, entryDate, mood, tags } = parsed.data;
  const entry = await updateEntry(id, {
    title,
    content,
    entryDate,
    mood: mood || null,
    tags: tags ?? null,
  });
  if (!entry) {
    return NextResponse.json({ error: "日记不存在" }, { status: 404 });
  }
  return NextResponse.json({ entry });
}

export async function DELETE(_req: Request, { params }: Props) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }
  const { id } = await params;
  await deleteEntry(id);
  return NextResponse.json({ ok: true });
}
