import { useParams, Link } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { ToolCard } from "@/components/ToolCard";
import { categoryMeta, getToolsByCategory, type ToolCategory } from "@/data/tools";
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbSeparator, BreadcrumbPage,
} from "@/components/ui/breadcrumb";

export default function CategoryPage() {
  const { categoryId } = useParams();
  const category = categoryId as ToolCategory;
  const meta = categoryMeta[category];

  if (!meta) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-muted-foreground">Category not found.</p>
        </div>
      </Layout>
    );
  }

  const catTools = getToolsByCategory(category);

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{meta.label}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <h1 className="font-display text-3xl font-bold">{meta.label}</h1>
        <p className="mt-2 text-muted-foreground">{meta.description}</p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {catTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </div>
    </Layout>
  );
}
