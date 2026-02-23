import { Link } from "react-router-dom";
import { type Tool, categoryMeta } from "@/data/tools";

const iconBgMap: Record<string, string> = {
  pdf: "bg-pdf/12 text-pdf",
  image: "bg-image/12 text-image",
  "ai-writing": "bg-ai-writing/12 text-ai-writing",
  "file-text": "bg-file-text/12 text-file-text",
  video: "bg-video/12 text-video",
  social: "bg-social/12 text-social",
};

export function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link
      to={`/tool/${tool.id}`}
      className="glass-card group relative flex flex-col p-5"
    >
      {tool.isNew && (
        <span
          className="absolute right-3 top-3 rounded-full px-2 py-0.5 text-[10px] font-semibold"
          style={{
            background: "hsl(var(--primary) / 0.15)",
            color: "hsl(var(--primary))",
            border: "1px solid hsl(var(--primary) / 0.2)",
          }}
        >
          New
        </span>
      )}
      <div className={`mb-3.5 flex h-11 w-11 items-center justify-center rounded-2xl ${iconBgMap[tool.category]}`}>
        <tool.icon className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold tracking-tight text-foreground">{tool.name}</h3>
      <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">{tool.description}</p>
    </Link>
  );
}
