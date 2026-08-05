import "server-only";

/** 从 Markdown 正文提取纯文本摘要。 */
export function plainTextExcerpt(markdown: string, max = 120): string {
  const text = markdown
    // 去掉代码块
    .replace(/```[\s\S]*?```/g, " ")
    // 去掉行内代码
    .replace(/`[^`]*`/g, " ")
    // 去掉图片
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    // 去掉链接（保留文字）
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    // 去掉 Markdown 强调符号
    .replace(/[*_#>~|]/g, " ")
    // 去掉标题符号
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? text.slice(0, max) + "…" : text;
}
