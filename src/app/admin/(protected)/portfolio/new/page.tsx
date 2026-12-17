import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { PageHeader } from "@/components/admin/display";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { hasPermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import {
  listAdminCategoryOptions,
  listAdminTechnologyOptions,
} from "@/modules/portfolio/application/admin-taxonomy-use-cases";

export const metadata: Metadata = {
  title: "New portfolio project | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

export default async function NewProjectPage() {
  await connection();
  const actor = await requireAdminPagePermission(PERMISSIONS.PORTFOLIO_CREATE);
  const [categories, technologies] = await Promise.all([
    listAdminCategoryOptions(actor),
    listAdminTechnologyOptions(actor),
  ]);

  return (
    <div>
      <PageHeader
        title="Add portfolio project"
        description="Create a case study. It starts as a draft; a cover image and category are required before publishing."
      >
        <Link
          href="/admin/portfolio"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Back to portfolio
        </Link>
      </PageHeader>

      {categories.length === 0 && (
        <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No project categories exist yet. Create a category first so the project
          can be published later.
        </p>
      )}

      <ProjectForm
        initial={{
          title: "",
          slug: "",
          projectType: "PERSONAL",
          summary: "",
          overview: "",
          challenge: "",
          solution: "",
          features: [],
          outcome: "",
          clientName: "",
          clientDisclosureApproved: false,
          liveDemoUrl: "",
          repositoryUrl: "",
          categoryIds: [],
          technologyIds: [],
          seoTitle: "",
          seoDescription: "",
        }}
        categories={categories.map((category) => ({
          id: category.id,
          name: category.name,
        }))}
        technologies={technologies.map((technology) => ({
          id: technology.id,
          name: technology.name,
        }))}
        canUploadMedia={hasPermission(actor, PERMISSIONS.MEDIA_UPLOAD)}
      />
    </div>
  );
}
