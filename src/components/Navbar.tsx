import { Link, useLocation } from "react-router-dom";
import { Search, Menu, X } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { categoryMeta, getToolsByCategory, type ToolCategory } from "@/data/tools";
import { ThemeToggle } from "@/components/ThemeToggle";

const categories = Object.keys(categoryMeta) as ToolCategory[];

const categoryColorMap: Record<string, string> = {
  pdf: "text-pdf",
  image: "text-image",
  "ai-writing": "text-ai-writing",
  "file-text": "text-file-text",
  video: "text-video",
  social: "text-social",
};

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const location = useLocation();

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{
              background: "linear-gradient(135deg, hsl(211 100% 55%), hsl(262 80% 65%))",
              boxShadow: "0 2px 12px hsl(211 100% 55% / 0.4)",
            }}
          >
            <span className="text-sm font-bold text-white">N</span>
          </div>
          <span
            className="font-semibold tracking-tight text-foreground"
            style={{ fontSize: "17px", letterSpacing: "-0.02em" }}
          >
            Nano Fixed
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden items-center gap-0.5 md:flex">
          {categories.map((cat) => (
            <div
              key={cat}
              className="relative"
              onMouseEnter={() => setActiveDropdown(cat)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <Link
                to={`/category/${cat}`}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 hover:bg-accent ${
                  location.pathname.includes(cat) ? "text-foreground bg-accent" : "text-muted-foreground"
                }`}
              >
                {categoryMeta[cat].label}
              </Link>

              {activeDropdown === cat && (
                <div className="absolute left-0 top-full pt-2 z-50">
                  <div className="w-64 rounded-2xl p-2 border border-border bg-card shadow-2xl shadow-black/20"
                    style={{
                      backdropFilter: "blur(24px) saturate(180%)",
                      WebkitBackdropFilter: "blur(24px) saturate(180%)",
                    }}
                  >
                    {getToolsByCategory(cat).map((tool) => (
                      <Link
                        key={tool.id}
                        to={`/tool/${tool.id}`}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-150 hover:bg-accent text-foreground"
                      >
                        <tool.icon className={`h-4 w-4 flex-shrink-0 ${categoryColorMap[cat]}`} />
                        <span className="font-medium text-foreground">{tool.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
          <Link
            to="/all-tools"
            className="rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-accent hover:text-foreground"
          >
            All Tools
          </Link>
          <Link
            to="/pricing"
            className="rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-accent hover:text-foreground"
          >
            Pricing
          </Link>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {searchOpen ? (
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search tools..."
                  className="h-9 w-48 rounded-full border-border/50 bg-accent/80 pl-9 text-sm backdrop-blur-sm"
                  autoFocus
                  onBlur={() => setSearchOpen(false)}
                />
              </div>
              <button
                onClick={() => setSearchOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/80 text-muted-foreground transition-all hover:bg-accent"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setSearchOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200 hover:bg-accent text-muted-foreground"
            >
              <Search className="h-4 w-4" />
            </button>
          )}

          <ThemeToggle />

          <button
            className="flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200 hover:bg-accent text-muted-foreground md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          className="border-t border-border bg-card p-4 md:hidden"
          style={{ backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}
        >
          <div className="space-y-1">
            {categories.map((cat) => (
              <div key={cat}>
                <Link
                  to={`/category/${cat}`}
                  className={`block rounded-xl px-3 py-2.5 text-sm font-semibold ${categoryColorMap[cat]}`}
                  onClick={() => setMobileOpen(false)}
                >
                  {categoryMeta[cat].label}
                </Link>
                <div className="ml-4 space-y-0.5">
                  {getToolsByCategory(cat).slice(0, 4).map((tool) => (
                    <Link
                      key={tool.id}
                      to={`/tool/${tool.id}`}
                      className="block rounded-xl px-3 py-1.5 text-sm text-foreground/70 hover:text-foreground hover:bg-accent"
                      onClick={() => setMobileOpen(false)}
                    >
                      {tool.name}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <Link
              to="/all-tools"
              className="block rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/70 hover:text-foreground"
              onClick={() => setMobileOpen(false)}
            >
              All Tools
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
