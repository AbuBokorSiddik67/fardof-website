import type { Metadata } from "next";
import { connection } from "next/server";
import { PageHeader } from "@/components/admin/display";
import { TechnologyForm } from "@/components/admin/TaxonomyForms";
import { Badge, Card } from "@/components/ui";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { hasPermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { listAdminTechnologies } from "@/modules/portfolio/application/admin-taxonomy-use-cases";

export const metadata: Metadata = {
  title: "Technology tags | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

export default async function PortfolioTechnologiesPage() {
  await connection();
  const actor = await requireAdminPagePermission(
    PERMISSIONS.PORTFOLIO_TECHNOLOGY_READ,
  );
  const technologies = await listAdminTechnologies(actor);
  const canCreate = hasPermission(
    actor,
    PERMISSIONS.PORTFOLIO_TECHNOLOGY_CREATE,
  );
  const canUpdate = hasPermission(
    actor,
    PERMISSIONS.PORTFOLIO_TECHNOLOGY_UPDATE,
  );

  return (
    <div>
      <PageHeader
        title="Technology tags"
        description="Technology tags appear in the public project technology stack. Tags are shared across projects."
      />

      {canCreate && (
        <Card className="mb-8">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Add a technology tag
          </h2>
          <TechnologyForm
            initial={{
              name: "",
              slug: "",
              websiteUrl: "",
              icon: "",
            }}
          />
        </Card>
      )}

      <section aria-labelledby="technologies-heading">
        <h2
          id="technologies-heading"
          className="mb-3 text-lg font-bold text-slate-900"
        >
          Existing tags
        </h2>

        {technologies.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-600">
            No technology tags exist yet.
          </p>
        ) : (
          <ul className="space-y-4">
            {technologies.map((technology) => (
              <li key={technology.id}>
                <Card>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {technology.name}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        {technology.slug}
                      </p>
                    </div>
                    <Badge variant="slate">
                      {technology.projectCount} project
                      {technology.projectCount === 1 ? "" : "s"}
                    </Badge>
                  </div>

                  {canUpdate ? (
                    <TechnologyForm
                      initial={{
                        id: technology.id,
                        name: technology.name,
                        slug: technology.slug,
                        websiteUrl: technology.websiteUrl ?? "",
                        icon: technology.icon ?? "",
                      }}
                    />
                  ) : (
                    <p className="text-sm text-slate-700">
                      {technology.websiteUrl ?? "No website URL"}
                    </p>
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
