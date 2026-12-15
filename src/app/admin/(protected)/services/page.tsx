import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { AdminActionForm } from "@/components/admin/AdminActionForm";
import { ContentStatusBadge, PageHeader, formatDateTime } from "@/components/admin/display";
import { EmptyTableRow } from "@/components/admin/EmptyTableRow";
import { Pagination } from "@/components/admin/Pagination";
import { serviceStatusAction } from "@/app/admin/(protected)/services/actions";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { hasPermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { listAdminServices } from "@/modules/services/application/admin-service-use-cases";
import { adminServiceListQuerySchema } from "@/modules/services/validation/admin-service";
import {
  readSearchParamObject,
  readSingleSearchParam,
  type SearchParamsRecord,
} from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Services | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

interface ServicesPageProps {
  searchParams: Promise<SearchParamsRecord>;
}

export default async function AdminServicesPage({
  searchParams,
}: ServicesPageProps) {
  await connection();
  const actor = await requireAdminPagePermission(PERMISSIONS.SERVICE_READ);
  const rawParams = await searchParams;
  const params = readSearchParamObject(rawParams);
  const parsed = adminServiceListQuerySchema.safeParse({
    status: readSingleSearchParam(rawParams.status),
    q: readSingleSearchParam(rawParams.q),
    page: readSingleSearchParam(rawParams.page),
    limit: readSingleSearchParam(rawParams.limit),
  });
  const query = parsed.success ? parsed.data : { page: 1, limit: 20 };
  const services = await listAdminServices(actor, query);

  const canCreate = hasPermission(actor, PERMISSIONS.SERVICE_CREATE);
  const canPublish = hasPermission(actor, PERMISSIONS.SERVICE_PUBLISH);
  const canArchive = hasPermission(actor, PERMISSIONS.SERVICE_ARCHIVE);

  return (
    <div>
      <PageHeader
        title="Services"
        description="Manage public service pages. New services start as drafts; publishing is a separate permission."
        action={canCreate ? { href: "/admin/services/new", label: "Add service" } : undefined}
      />

      <form
        method="get"
        className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end"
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
        <button
          type="submit"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
        >
          Filter
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Service</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Order</th>
              <th className="px-4 py-3 font-semibold">Updated</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {services.items.length === 0 ? (
              <EmptyTableRow colSpan={5}>
                No services match the current filter.
              </EmptyTableRow>
            ) : (
              services.items.map((service) => (
                <tr key={service.id} className="align-top">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-slate-900">{service.title}</p>
                    <p className="mt-0.5 font-mono text-xs text-slate-500">/{service.slug}</p>
                    <p className="mt-1 max-w-md text-xs text-slate-600">{service.summary}</p>
                  </td>
                  <td className="px-4 py-4">
                    <ContentStatusBadge status={service.status} />
                  </td>
                  <td className="px-4 py-4 text-slate-600">{service.sortOrder}</td>
                  <td className="px-4 py-4 text-xs text-slate-600">
                    {formatDateTime(service.updatedAt)}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-col items-end gap-2">
                      <Link
                        href={`/admin/services/${service.id}/edit`}
                        className="text-sm font-semibold text-brand hover:text-brand-hover"
                      >
                        Edit
                      </Link>
                      {service.status !== "ARCHIVED" && canPublish && (
                        <AdminActionForm
                          action={serviceStatusAction}
                          hiddenFields={{
                            id: service.id,
                            action:
                              service.status === "PUBLISHED" ? "unpublish" : "publish",
                          }}
                          label={
                            service.status === "PUBLISHED" ? "Unpublish" : "Publish"
                          }
                          pendingLabel="Updating…"
                          variant="outline"
                          size="sm"
                        />
                      )}
                      {service.status !== "ARCHIVED" && canArchive && (
                        <AdminActionForm
                          action={serviceStatusAction}
                          hiddenFields={{ id: service.id, action: "archive" }}
                          label="Archive"
                          pendingLabel="Archiving…"
                          variant="ghost"
                          size="sm"
                          confirmMessage="Archive this service? It will no longer appear publicly."
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={services.page}
        totalPages={services.totalPages}
        basePath="/admin/services"
        searchParams={params}
      />
    </div>
  );
}
