import { Link } from "react-router-dom";
import { categoryMeta, type ToolCategory } from "@/data/tools";

const categories = Object.keys(categoryMeta) as ToolCategory[];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div
                className="flex h-7 w-7 items-center justify-center rounded-xl"
                style={{
                  background: "linear-gradient(135deg, hsl(211 100% 55%), hsl(262 80% 65%))",
                }}
              >
                <span className="text-xs font-bold text-white">N</span>
              </div>
              <span className="font-semibold text-foreground tracking-tight">Nano Fixed</span>
            </Link>
            <p className="mt-3 text-sm text-foreground/65 leading-relaxed">
              Free online tools for PDF, images, writing, and more. No signup required.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Categories</h4>
            <ul className="space-y-2.5">
              {categories.map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/category/${cat}`}
                    className="text-sm text-foreground/65 transition-colors hover:text-foreground"
                  >
                    {categoryMeta[cat].label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Links */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Links</h4>
            <ul className="space-y-2.5">
              <li><Link to="/all-tools" className="text-sm text-foreground/65 transition-colors hover:text-foreground">All Tools</Link></li>
              <li><Link to="/about" className="text-sm text-foreground/65 transition-colors hover:text-foreground">About</Link></li>
              <li><Link to="/pricing" className="text-sm text-foreground/65 transition-colors hover:text-foreground">Pricing</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Privacy</h4>
            <p className="text-sm text-foreground/65 leading-relaxed">
              All tools run in your browser. Your files never leave your device.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-center text-xs text-foreground/50">
          © {new Date().getFullYear()} Nano Fixed. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
