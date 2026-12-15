import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";

import { Container, SectionHeading } from "@/components/ui";
import { EmptyState } from "@/components/public/EmptyState";
import { PublicProjectCard } from "@/components/public/PublicProjectCard";
import { buildPageMetadata } from "@/lib/seo";
import { slugSchema } from "@/lib/validation/slugs";
import {
  listPublicProjectCategories,
  listPublicProjects,
} from "@/modules/portfolio/application/public-project-queries";

export const metadata = buildPageMetadata({
  title: "Portfolio & case studies",
  description:
    "Published software engineering, AI automation, and cloud infrastructure projects with engineering case studies.",
  path: "/portfolio",
});

interface PortfolioPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function readSingleValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

function PortfolioSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mb-8 flex flex-wrap gap-2">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-10 w-28 animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="animate-pulse rounded-xl border border-slate-200 bg-white p-6"
          >
            <div className="mb-5 h-44 rounded-lg bg-slate-100" />
            <div className="mb-3 h-5 w-2/3 rounded bg-slate-100" />
            <div className="mb-2 h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-5/6 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function PortfolioContent({ searchParams }: PortfolioPageProps) {
  await connection();
  const rawSearchParams = await searchParams;
  const requestedCategory = readSingleValue(rawSearchParams.category);
  const parsedCategory = requestedCategory
    ? slugSchema.safeParse(requestedCategory)
    : null;
  const categorySlug = parsedCategory?.success
    ? parsedCategory.data
    : undefined;
  const categories = await listPublicProjectCategories();
  const activeCategory = categories.find(
    (category) => category.slug === categorySlug,
  );

  const projects = await listPublicProjects({ category: categorySlug, limit: 24 });

  return (
    <>
      <nav aria-label="Filter projects by category" className="mb-4">
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link
              href="/portfolio"
              aria-current={categorySlug ? undefined : "page"}
              className={`inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                categorySlug
                  ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  : "bg-brand text-white"
              }`}
            >
              All projects
            </Link>
          </li>
          {categories.map((category) => {
            const isActive = category.slug === categorySlug;

            return (
              <li key={category.id}>
                <Link
                  href={`/portfolio?category=${encodeURIComponent(category.slug)}`}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-brand text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {category.name}
                  <span
                    className={`rounded-full px-1.5 text-xs ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-white text-slate-500"
                    }`}
                  >
                    {category.projectCount}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <p className="mb-8 text-sm text-slate-600" aria-live="polite">
        {projects.total} published{" "}
        {projects.total === 1 ? "project" : "projects"}
        {activeCategory ? ` in ${activeCategory.name}` : ""}.
      </p>

      {projects.items.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {projects.items.map((project) => (
            <PublicProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            categorySlug
              ? "No projects in this category"
              : "No published projects yet"
          }
          description={
            categorySlug
              ? "No published projects currently match this category filter. Try another category or view all projects."
              : "Published case studies will appear here as work is completed and approved for publication."
          }
          actionLabel={categorySlug ? "View all projects" : "Contact us"}
          actionHref={categorySlug ? "/portfolio" : "/contact"}
        />
      )}
    </>
  );
}

export default function PortfolioPage({ searchParams }: PortfolioPageProps) {
  return (
    <div className="py-16 md:py-24">
      <Container>
        <div className="mb-12 max-w-3xl">
          <SectionHeading
            as="h1"
            badge="Portfolio"
            title="Selected Work & Case Studies"
            subtitle="Published projects across software engineering, AI automation, and cloud infrastructure. Each label indicates whether the work was personal, internal, concept, or delivered for a client."
          />
        </div>

        <Suspense fallback={<PortfolioSkeleton />}>
          <PortfolioContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
