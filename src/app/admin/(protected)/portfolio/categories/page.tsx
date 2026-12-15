import type { Metadata } from "next";
import { connection } from "next/server";
import { PageHeader } from "@/components/admin/display";
import { CategoryForm } from "@/components/admin/TaxonomyForms";
import { Badge, Card } from "@/components/ui";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { hasPermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { listAdminCategories } from "@/modules/portfolio/application/admin-taxonomy-use-cases";

export const metadata: Metadata = {
  title: "Portfolio categories | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

export default async function PortfolioCategoriesPage() {
  await connection();
  const actor = await requireAdminPagePermission(
    PERMISSIONS.PORTFOLIO_CATEGORY_READ,
  );
  const categories = await listAdminCategories(actor);
  const canCreate = hasPermission(actor, PERMISSIONS.PORTFOLIO_CATEGORY_CREATE);
  const canUpdate = hasPermission(actor, PERMISSIONS.PORTFOLIO_CATEGORY_UPDATE);

  return (
    <div>
      <PageHeader
        title="Portfolio categories"
        description="Categories power the public portfolio filter. Renaming a category keeps its assignments; a slug change updates the filter value."
      />

      {canCreate && (
        <Card className="mb-8">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Add a category
          </h2>
          <CategoryForm
            initial={{
              name: "",
              slug: "",
              description: "",
              sortOrder: categories.length,
            }}
          />
        </Card>
      )}

      <section aria-labelledby="categories-heading">
        <h2
          id="categories-heading"
          className="mb-3 text-lg font-bold text-slate-900"
        >
          Existing categories
        </h2>

        {categories.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-600">
            No categories yet. Projects cannot be published without at least one
            category.
          </p>
        ) : (
          <ul className="space-y-4">
            {categories.map((category) => (
              <li key={category.id}>
                <Card>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {category.name}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        {category.slug}
                      </p>
                    </div>
                    <Badge variant="slate">
                      {category.projectCount} project
                      {category.projectCount === 1 ? "" : "s"}
                    </Badge>
                  </div>

                  {canUpdate ? (
                    <CategoryForm
                      initial={{
                        id: category.id,
                        name: category.name,
                        slug: category.slug,
                        description: category.description ?? "",
                        sortOrder: category.sortOrder,
                      }}
                    />
                  ) : (
                    <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                      <div>
                        <dt className="text-slate-500">Description</dt>
                        <dd className="text-slate-900">
                          {category.description ?? "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Sort order</dt>
                        <dd className="text-slate-900">{category.sortOrder}</dd>
                      </div>
                    </dl>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
