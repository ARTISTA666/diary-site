import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Markdown 渲染：使用 typography 插件，样式刻意克制（极简）。 */
export function Markdown({ content }: { content: string }) {
  return (
    <div className="prose prose-stone dark:prose-invert prose-headings:font-semibold prose-headings:tracking-tight prose-p:leading-relaxed prose-a:font-normal prose-blockquote:font-normal prose-blockquote:not-italic max-w-none">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
