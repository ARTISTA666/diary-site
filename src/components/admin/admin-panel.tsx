"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDate, todayISO } from "@/lib/dates";
import type { Entry } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Markdown } from "@/components/markdown";

interface Props {
  entries: Entry[];
}

interface FormState {
  id: string | null;
  title: string;
  content: string;
  entryDate: string;
  mood: string;
  tags: string;
}

const emptyForm = (): FormState => ({
  id: null,
  title: "",
  content: "",
  entryDate: todayISO(),
  mood: "",
  tags: "",
});

export function AdminPanel({ entries }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<FormState | null>(null);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const tags = useMemo(
    () =>
      form?.tags
        .split(/[,，\s]+/)
        .map((t) => t.trim())
        .filter(Boolean) ?? [],
    [form?.tags],
  );

  function startNew() {
    setForm(emptyForm());
    setPreview(false);
    setError(null);
  }

  function startEdit(entry: Entry) {
    setForm({
      id: entry.id,
      title: entry.title,
      content: entry.content,
      entryDate: entry.entryDate,
      mood: entry.mood ?? "",
      tags: entry.tags?.join(", ") ?? "",
    });
    setPreview(false);
    setError(null);
  }

  function cancel() {
    setForm(null);
    setError(null);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError(null);
    try {
      const url = form.id ? `/api/entries/${form.id}` : "/api/entries";
      const res = await fetch(url, {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          content: form.content,
          entryDate: form.entryDate,
          mood: form.mood,
          tags,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "保存失败");
        setSaving(false);
        return;
      }
      setSaving(false);
      setForm(null);
      router.refresh();
    } catch {
      setError("网络错误，请重试");
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("确定删除这篇日记？此操作不可恢复。")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/entries/${id}`, { method: "DELETE" });
      if (!res.ok) {
        setError("删除失败");
        setDeletingId(null);
        return;
      }
      router.refresh();
    } catch {
      setError("网络错误，请重试");
    }
    setDeletingId(null);
  }

  async function logout() {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight">管理</h1>
          <p className="text-sm text-muted">共 {entries.length} 篇日记。</p>
        </div>
        <div className="flex items-center gap-2">
          {!form && (
            <Button onClick={startNew}>写日记</Button>
          )}
          <Button variant="ghost" size="sm" onClick={logout}>
            登出
          </Button>
        </div>
      </div>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
          {error}
        </p>
      )}

      {form && (
        <form onSubmit={save} className="space-y-4 rounded-md border border-border p-5">
          <div className="grid grid-cols-2 gap-4">
            <label className="space-y-1.5 text-sm">
              <span className="text-muted">日期</span>
              <Input
                type="date"
                value={form.entryDate}
                onChange={(e) => setForm({ ...form, entryDate: e.target.value })}
                required
              />
            </label>
            <label className="space-y-1.5 text-sm">
              <span className="text-muted">心情（可选，如 🌤️）</span>
              <Input
                value={form.mood}
                onChange={(e) => setForm({ ...form, mood: e.target.value })}
                placeholder="可留空"
              />
            </label>
          </div>
          <label className="block space-y-1.5 text-sm">
            <span className="text-muted">标题</span>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="今天发生了什么？"
              required
              maxLength={200}
            />
          </label>
          <label className="block space-y-1.5 text-sm">
            <span className="text-muted">标签（用逗号分隔，可选）</span>
            <Input
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="生活, 工作"
            />
          </label>
          <div className="space-y-1.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted">正文（Markdown）</span>
              <button
                type="button"
                onClick={() => setPreview((p) => !p)}
                className="text-xs text-muted underline underline-offset-4 hover:text-foreground"
              >
                {preview ? "编辑" : "预览"}
              </button>
            </div>
            {preview ? (
              <div className="min-h-[240px] rounded-md border border-border px-4 py-3">
                {form.content.trim() ? (
                  <Markdown content={form.content} />
                ) : (
                  <p className="text-sm text-muted">（空）</p>
                )}
              </div>
            ) : (
              <Textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder={"支持 Markdown：\n\n## 标题\n\n- 列表\n\n**加粗** 等"}
                className="min-h-[240px] font-mono text-[13px] leading-relaxed"
                required
              />
            )}
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? "保存中…" : form.id ? "保存修改" : "发布"}
            </Button>
            <Button type="button" variant="ghost" onClick={cancel}>
              取消
            </Button>
          </div>
        </form>
      )}

      {entries.length === 0 ? (
        <div className="rounded-md border border-dashed border-border py-16 text-center text-sm text-muted">
          还没有日记，点击右上角「写日记」开始记录。
        </div>
      ) : (
        <ol className="divide-y divide-border rounded-md border border-border">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex items-center justify-between gap-4 px-4 py-3"
            >
              <button
                onClick={() => startEdit(entry)}
                className="min-w-0 flex-1 text-left"
              >
                <div className="flex items-baseline gap-3">
                  <time className="shrink-0 text-xs tabular-nums text-muted">
                    {formatDate(entry.entryDate)}
                  </time>
                  {entry.mood && (
                    <span className="shrink-0 text-xs">{entry.mood}</span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-sm font-medium">
                  {entry.title}
                </p>
              </button>
              <div className="flex shrink-0 items-center gap-1">
                <Button variant="ghost" size="sm" onClick={() => startEdit(entry)}>
                  编辑
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                  disabled={deletingId === entry.id}
                  onClick={() => remove(entry.id)}
                >
                  删除
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
