import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { projectStatusAction } from "@/app/admin/(protected)/portfolio/actions";
import { AdminActionForm } from "@/components/admin/AdminActionForm";
import {
  ContentStatusBadge,
  PageHeader,
  formatDateTime,
} from "@/components/admin/display";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { hasPermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { projectPublishBlockers } from "@/modules/portfolio/domain/admin-project";
import { getAdminProject } from "@/modules/portfolio/application/admin-project-use-cases";
import {
  listAdminCategoryOptions,
  listAdminTechnologyOptions,
} from "@/modules/portfolio/application/admin-taxonomy-use-cases";

export const metadata: Metadata = {
  title: "Edit portfolio project | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

interface EditProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProjectPage({
  params,
}: EditProjectPageProps) {
  await connection();
  const { id } = await params;
  const actor = await requireAdminPagePermission(PERMISSIONS.PORTFOLIO_READ);
  const [project, categories, technologies] = await Promise.all([
    getAdminProject(actor, id),
    listAdminCategoryOptions(actor),
    listAdminTechnologyOptions(actor),
  ]);

  if (!project) {
    notFound();
  }

  const canPublish = hasPermission(actor, PERMISSIONS.PORTFOLIO_PUBLISH);
  const canArchive = hasPermission(actor, PERMISSIONS.PORTFOLIO_ARCHIVE);
  const canUpdate = hasPermission(actor, PERMISSIONS.PORTFOLIO_UPDATE);
  const isArchived = project.status === "ARCHIVED";
  const blockers = projectPublishBlockers({
    title: project.title,
    slug: project.slug,
    projectType: project.projectType,
    summary: project.summary,
    overview: project.overview,
    categoryCount: project.categories.length,
    images: project.images.map((image) => ({
      isCover: image.isCover,
      altText: image.altText,
    })),
  });

  return (
    <div>
      <PageHeader
        title={project.title}
        description={`Editing /portfolio/${project.slug}`}
      >
        <Link
          href="/admin/portfolio"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Back to portfolio
        </Link>
        <Link
          href={`/admin/portfolio/${project.id}/preview`}
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Preview
        </Link>
        {canUpdate && (
          <Link
            href={`/admin/portfolio/${project.id}/images`}
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Images ({project.images.length})
          </Link>
        )}
      </PageHeader>

      <div className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <ContentStatusBadge status={project.status} />
            {project.isFeatured && <span className="text-xs font-semibold text-amber-700">Featured</span>}
            <span className="text-xs text-slate-500">
              Last updated {formatDateTime(project.updatedAt)}
            </span>
          </div>
          {project.status !== "PUBLISHED" && blockers.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <p className="font-semibold">Before this project can be published:</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {blockers.map((blocker) => (
                  <li key={blocker}>{blocker}</li>
                ))}
              </ul>
            </div>
          )}
          {isArchived && (
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
              This project is archived and does not appear publicly. Publishing it
              again will restore it to the public portfolio.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-start gap-2">
          {canPublish && (
            <AdminActionForm
              key="publish-state"
              action={projectStatusAction}
              hiddenFields={{
                id: project.id,
                action:
                  project.status === "PUBLISHED" ? "unpublish" : "publish",
              }}
              label={project.status === "PUBLISHED" ? "Unpublish" : "Publish"}
              pendingLabel="Updating…"
            />
          )}
          {canUpdate && (
            <AdminActionForm
              key="feature"
              action={projectStatusAction}
              hiddenFields={{
                id: project.id,
                action: project.isFeatured ? "unfeature" : "feature",
              }}
              label={project.isFeatured ? "Unfeature" : "Feature"}
              pendingLabel="Updating…"
              variant="ghost"
            />
          )}
          {canArchive && (
            <AdminActionForm
              key="archive"
              action={projectStatusAction}
              hiddenFields={{ id: project.id, action: "archive" }}
              label="Archive"
              pendingLabel="Archiving…"
              variant="ghost"
              disabled={isArchived}
              confirmMessage="Archive this project? It will no longer appear publicly."
            />
          )}
        </div>
      </div>

      <ProjectForm
        initial={{
          id: project.id,
          title: project.title,
          slug: project.slug,
          projectType: project.projectType,
          summary: project.summary,
          overview: project.overview,
          challenge: project.challenge ?? "",
          solution: project.solution ?? "",
          features: project.features,
          outcome: project.outcome ?? "",
          clientName: project.clientName ?? "",
          clientDisclosureApproved: project.clientDisclosureApproved,
          liveDemoUrl: project.liveDemoUrl ?? "",
          repositoryUrl: project.repositoryUrl ?? "",
          categoryIds: project.categories.map((category) => category.id),
          technologyIds: project.technologies.map((technology) => technology.id),
          seoTitle: project.seoTitle ?? "",
          seoDescription: project.seoDescription ?? "",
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
        hasCoverImage={project.images.some((image) => image.isCover)}
      />
    </div>
  );
}
