import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, ArrowRight, Sparkles } from "lucide-react";
import { Layout } from "@/components/Layout";
import { ToolCard } from "@/components/ToolCard";
import { Input } from "@/components/ui/input";
import {
  tools, categoryMeta, getPopularTools, getNewTools,
  getToolsByCategory, type ToolCategory,
} from "@/data/tools";
import { Layers, FileText, ImageIcon, PenTool, FileType, Video, Download } from "lucide-react";

const categoryIcons: Record<string, React.ComponentType<any>> = {
  pdf: FileText,
  image: ImageIcon,
  "ai-writing": PenTool,
  "file-text": FileType,
  video: Video,
  social: Download,
};

const categories = Object.keys(categoryMeta) as ToolCategory[];

const categoryIconBg: Record<string, string> = {
  pdf: "bg-pdf/12 text-pdf",
  image: "bg-image/12 text-image",
  "ai-writing": "bg-ai-writing/12 text-ai-writing",
  "file-text": "bg-file-text/12 text-file-text",
  video: "bg-video/12 text-video",
  social: "bg-social/12 text-social",
};

const categoryGlow: Record<string, string> = {
  pdf: "hover:shadow-[0_8px_32px_hsl(0_72%_55%/0.15)]",
  image: "hover:shadow-[0_8px_32px_hsl(170_70%_40%/0.15)]",
  "ai-writing": "hover:shadow-[0_8px_32px_hsl(262_80%_58%/0.15)]",
  "file-text": "hover:shadow-[0_8px_32px_hsl(38_90%_50%/0.15)]",
  video: "hover:shadow-[0_8px_32px_hsl(330_70%_52%/0.15)]",
  social: "hover:shadow-[0_8px_32px_hsl(211_100%_50%/0.15)]",
};

const Index = () => {
  const [search, setSearch] = useState("");

  const filtered = search
    ? tools.filter(t =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase())
    )
    : [];

  return (
    <Layout>
      {/* ── Full-page wrapper with content-shield so blobs blur under text ── */}
      <div className="relative content-shield">

        {/* Hero */}
        <section className="relative">
          <div className="relative mx-auto max-w-4xl px-4 pt-24 pb-16 text-center sm:pt-32">
            {/* Badge */}
            <div
              className="mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium"
              style={{
                background: "hsl(var(--primary) / 0.1)",
                border: "1px solid hsl(var(--primary) / 0.2)",
                color: "hsl(var(--primary))",
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              250+ Free Online Tools
            </div>

            <h1
              className="text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl"
              style={{ letterSpacing: "-0.04em", lineHeight: 1.05 }}
            >
              Every tool you need,
              <br />
              <span
                className="liquid-gradient bg-clip-text text-transparent"
                style={{ WebkitBackgroundClip: "text" }}
              >
                all in one place
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-lg text-base text-muted-foreground" style={{ lineHeight: 1.7 }}>
              PDF, image, AI writing, and text tools — free, fast, and private. No signup needed.
            </p>

            {/* Search */}
            <div className="relative mx-auto mt-10 max-w-md z-20">
              <div className="relative overflow-hidden rounded-full border border-border bg-card/80 shadow-lg shadow-black/10"
                style={{ backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)" }}
              >
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tools..."
                  className="h-12 w-full bg-transparent pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>

              {search && (
                <div
                  className="absolute left-0 right-0 top-full mt-2 z-50 overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-black/25"
                  style={{
                    backdropFilter: "blur(24px) saturate(180%)",
                    WebkitBackdropFilter: "blur(24px) saturate(180%)",
                  }}
                >
                  {filtered.length === 0 ? (
                    <p className="px-4 py-5 text-center text-sm text-muted-foreground">No tools found</p>
                  ) : (
                    <div className="p-2">
                      {filtered.slice(0, 6).map((tool) => (
                        <Link
                          key={tool.id}
                          to={`/tool/${tool.id}`}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all hover:bg-accent text-foreground"
                        >
                          <tool.icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <div>
                            <span className="font-medium text-foreground">{tool.name}</span>
                            <span className="ml-2 text-xs text-muted-foreground">{categoryMeta[tool.category].label}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="mx-auto max-w-7xl px-4 pb-16">
          <h2 className="mb-6 text-xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>Categories</h2>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((cat) => {
              const meta = categoryMeta[cat];
              const catTools = getToolsByCategory(cat);
              return (
                <Link
                  key={cat}
                  to={`/category/${cat}`}
                  className={`glass-card group flex flex-col p-5 ${categoryGlow[cat]}`}
                >
                  <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-2xl ${categoryIconBg[cat]}`}>
                    {(() => { const Icon = categoryIcons[cat]; return Icon ? <Icon className="h-5 w-5" /> : null; })()}
                  </div>
                  <h3 className="text-sm font-semibold tracking-tight text-foreground">{meta.label}</h3>
                  <p className="mt-3 flex items-center text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                    {catTools.length} tools <ArrowRight className="ml-1 h-3 w-3" />
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Popular */}
        <section className="mx-auto max-w-7xl px-4 pb-16">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>Popular Tools</h2>
            <Link to="/all-tools" className="text-sm text-muted-foreground hover:text-foreground transition-colors">View all →</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {getPopularTools().map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>

        {/* New */}
        <section className="mx-auto max-w-7xl px-4 pb-24">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
              <span className="mr-2">✨</span>New Tools
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {getNewTools().map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>

      </div>{/* end continuous bg wrapper */}
    </Layout>
  );
};

export default Index;
