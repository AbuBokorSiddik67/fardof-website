import type { Metadata } from "next";
import { connection } from "next/server";
import {
  PageHeader,
  formatDateTime,
  formatEnumLabel,
} from "@/components/admin/display";
import { EmptyTableRow } from "@/components/admin/EmptyTableRow";
import { Pagination } from "@/components/admin/Pagination";
import { Badge } from "@/components/ui";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import {
  AUDIT_ACTIONS,
  AUDIT_ENTITY_TYPES,
} from "@/modules/audit/domain/audit";
import { listAdminAuditEvents } from "@/modules/audit/application/list-audit-events";
import { adminAuditListQuerySchema } from "@/modules/audit/validation/admin-audit-query";
import {
  readSearchParamObject,
  readSingleSearchParam,
  type SearchParamsRecord,
} from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Audit log | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

interface AuditPageProps {
  searchParams: Promise<SearchParamsRecord>;
}

function renderMetadata(metadata: unknown): string {
  if (metadata === null || metadata === undefined) return "—";

  try {
    return JSON.stringify(metadata);
  } catch {
    return "—";
  }
}

export default async function AdminAuditPage({ searchParams }: AuditPageProps) {
  await connection();
  const actor = await requireAdminPagePermission(PERMISSIONS.AUDIT_READ);
  const rawParams = await searchParams;
  const params = readSearchParamObject(rawParams);
  const parsed = adminAuditListQuerySchema.safeParse({
    action: readSingleSearchParam(rawParams.action),
    entityType: readSingleSearchParam(rawParams.entityType),
    page: readSingleSearchParam(rawParams.page),
    limit: readSingleSearchParam(rawParams.limit),
  });
  const query = parsed.success ? parsed.data : { page: 1, limit: 25 };
  const events = await listAdminAuditEvents(actor, query);

  return (
    <div>
      <PageHeader
        title="Audit log"
        description="Important admin actions recorded by the server. This log is read-only and visible to Super Admins only."
      />

      <form
        method="get"
        className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-end"
      >
        <div className="flex-1">
          <label htmlFor="action" className="mb-1 block text-xs font-medium text-slate-700">
            Action
          </label>
          <select
            id="action"
            name="action"
            defaultValue={params.action ?? ""}
            className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All actions</option>
            {AUDIT_ACTIONS.map((action) => (
              <option key={action} value={action}>
                {formatEnumLabel(action)}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label htmlFor="entityType" className="mb-1 block text-xs font-medium text-slate-700">
            Entity type
          </label>
          <select
            id="entityType"
            name="entityType"
            defaultValue={params.entityType ?? ""}
            className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All entity types</option>
            {AUDIT_ENTITY_TYPES.map((entityType) => (
              <option key={entityType} value={entityType}>
                {entityType}
              </option>
            ))}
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
        {events.total} event{events.total === 1 ? "" : "s"} found
      </p>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">When</th>
              <th className="px-4 py-3 font-semibold">Actor</th>
              <th className="px-4 py-3 font-semibold">Action</th>
              <th className="px-4 py-3 font-semibold">Entity</th>
              <th className="px-4 py-3 font-semibold">Metadata</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {events.items.length === 0 ? (
              <EmptyTableRow colSpan={5}>
                No audit events match the current filter.
              </EmptyTableRow>
            ) : (
              events.items.map((event) => (
                <tr key={event.id} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                    {formatDateTime(event.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    {event.actor
                      ? `${event.actor.name ?? event.actor.email}`
                      : "System"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="slate">{formatEnumLabel(event.action)}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    <p className="font-medium">{event.entityType}</p>
                    {event.entityId && (
                      <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                        {event.entityId}
                      </p>
                    )}
                  </td>
                  <td className="max-w-sm px-4 py-3">
                    <code className="block break-words rounded bg-slate-50 px-2 py-1 text-[11px] text-slate-700">
                      {renderMetadata(event.metadata)}
                    </code>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={events.page}
        totalPages={events.totalPages}
        basePath="/admin/audit"
        searchParams={params}
      />
    </div>
  );
}
