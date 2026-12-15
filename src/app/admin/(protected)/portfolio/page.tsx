import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { projectStatusAction } from "@/app/admin/(protected)/portfolio/actions";
import { AdminActionForm } from "@/components/admin/AdminActionForm";
import {
  ContentStatusBadge,
  PageHeader,
  formatDate,
  formatDateTime,
} from "@/components/admin/display";
import { EmptyTableRow } from "@/components/admin/EmptyTableRow";
import { MediaThumbnail } from "@/components/admin/MediaThumbnail";
import { Pagination } from "@/components/admin/Pagination";
import { Badge } from "@/components/ui";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { hasPermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { projectTypeLabel } from "@/modules/portfolio/domain/project-type";
import { listAdminProjects } from "@/modules/portfolio/application/admin-project-use-cases";
import { adminProjectListQuerySchema } from "@/modules/portfolio/validation/admin-project";
import {
  readSearchParamObject,
  readSingleSearchParam,
  type SearchParamsRecord,
} from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Portfolio | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

interface PortfolioPageProps {
  searchParams: Promise<SearchParamsRecord>;
}

export default async function AdminPortfolioPage({
  searchParams,
}: PortfolioPageProps) {
  await connection();
  const actor = await requireAdminPagePermission(PERMISSIONS.PORTFOLIO_READ);
  const rawParams = await searchParams;
  const params = readSearchParamObject(rawParams);
  const parsed = adminProjectListQuerySchema.safeParse({
    status: readSingleSearchParam(rawParams.status),
    projectType: readSingleSearchParam(rawParams.projectType),
    q: readSingleSearchParam(rawParams.q),
    page: readSingleSearchParam(rawParams.page),
    limit: readSingleSearchParam(rawParams.limit),
  });
  const query = parsed.success ? parsed.data : { page: 1, limit: 20 };
  const projects = await listAdminProjects(actor, query);

  const canCreate = hasPermission(actor, PERMISSIONS.PORTFOLIO_CREATE);
  const canPublish = hasPermission(actor, PERMISSIONS.PORTFOLIO_PUBLISH);
  const canArchive = hasPermission(actor, PERMISSIONS.PORTFOLIO_ARCHIVE);
  const canUpdate = hasPermission(actor, PERMISSIONS.PORTFOLIO_UPDATE);

  return (
    <div>
      <PageHeader
        title="Portfolio"
        description="Manage case studies. New projects start as drafts; publishing and featuring are separate actions."
        action={
          canCreate
            ? { href: "/admin/portfolio/new", label: "Add project" }
            : undefined
        }
      >
        <Link
          href="/admin/portfolio/categories"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Categories
        </Link>
        <Link
          href="/admin/portfolio/technologies"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Technologies
        </Link>
      </PageHeader>

      <form
        method="get"
        className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-end"
      >
        <div className="flex-1">
          <label htmlFor="q" className="mb-1 block text-xs font-medium text-slate-700">
            Search title or slug
          </label>
          <input
            id="q"
            name="q"
            defaultValue={params.q ?? ""}
            maxLength={120}
            className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="status" className="mb-1 block text-xs font-medium text-slate-700">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={params.status ?? ""}
            className="block rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
        <div>
          <label htmlFor="projectType" className="mb-1 block text-xs font-medium text-slate-700">
            Project type
          </label>
          <select
            id="projectType"
            name="projectType"
            defaultValue={params.projectType ?? ""}
            className="block rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All types</option>
            <option value="CLIENT">Client</option>
            <option value="INTERNAL">Internal</option>
            <option value="PERSONAL">Personal</option>
            <option value="CONCEPT">Concept</option>
          </select>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
        >
          Filter
        </button>
      </form>

      <p className="mb-3 text-xs text-slate-500">
        {projects.total} project{projects.total === 1 ? "" : "s"} found
      </p>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Project</th>
              <th className="px-4 py-3 font-semibold">Type</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Published</th>
              <th className="px-4 py-3 font-semibold">Updated</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {projects.items.length === 0 ? (
              <EmptyTableRow colSpan={6}>
                No projects match the current filter.
              </EmptyTableRow>
            ) : (
              projects.items.map((project) => (
                <tr key={project.id} className="align-top">
                  <td className="px-4 py-4">
                    <div className="flex gap-3">
                      {project.coverImage ? (
                        <MediaThumbnail
                          storageKey={project.coverImage.media.storageKey}
                          alt={project.coverImage.altText}
                        />
                      ) : (
                        <div className="flex h-16 w-24 items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                          No cover
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">
                          {project.title}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-slate-500">
                          /portfolio/{project.slug}
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {project.isFeatured && (
                            <Badge variant="amber">Featured</Badge>
                          )}
                          {project.categories.map((category) => (
                            <Badge key={category.id} variant="slate">
                              {category.name}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600">
                    {projectTypeLabel(project.projectType)}
                  </td>
                  <td className="px-4 py-4">
                    <ContentStatusBadge status={project.status} />
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600">
                    {project.publishedAt ? formatDate(project.publishedAt) : "—"}
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600">
                    {formatDateTime(project.updatedAt)}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Link
                          href={`/admin/portfolio/${project.id}/edit`}
                          className="text-sm font-semibold text-brand hover:text-brand-hover"
                        >
                          Edit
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
                            Images
                          </Link>
                        )}
                      </div>

                      <div className="flex flex-wrap items-start justify-end gap-2">
                        {project.status !== "ARCHIVED" && canPublish && (
                          <AdminActionForm
                            action={projectStatusAction}
                            hiddenFields={{
                              id: project.id,
                              action:
                                project.status === "PUBLISHED"
                                  ? "unpublish"
                                  : "publish",
                            }}
                            label={
                              project.status === "PUBLISHED"
                                ? "Unpublish"
                                : "Publish"
                            }
                            pendingLabel="Updating…"
                          />
                        )}
                        {canUpdate && (
                          <AdminActionForm
                            action={projectStatusAction}
                            hiddenFields={{
                              id: project.id,
                              action: project.isFeatured
                                ? "unfeature"
                                : "feature",
                            }}
                            label={
                              project.isFeatured ? "Unfeature" : "Feature"
                            }
                            pendingLabel="Updating…"
                            variant="ghost"
                          />
                        )}
                        {project.status !== "ARCHIVED" && canArchive && (
                          <AdminActionForm
                            action={projectStatusAction}
                            hiddenFields={{ id: project.id, action: "archive" }}
                            label="Archive"
                            pendingLabel="Archiving…"
                            variant="ghost"
                            confirmMessage="Archive this project? It will no longer appear publicly."
                          />
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={projects.page}
        totalPages={projects.totalPages}
        basePath="/admin/portfolio"
        searchParams={params}
      />
    </div>
  );
}
