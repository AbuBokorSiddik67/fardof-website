import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import {
  InquiryStatusBadge,
  PageHeader,
  formatDateTime,
} from "@/components/admin/display";
import { EmptyTableRow } from "@/components/admin/EmptyTableRow";
import { Pagination } from "@/components/admin/Pagination";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { listAdminInquiries } from "@/modules/inquiries/application/admin-inquiry-use-cases";
import { adminInquiryListQuerySchema } from "@/modules/inquiries/validation/admin-inquiry";
import {
  readSearchParamObject,
  readSingleSearchParam,
  type SearchParamsRecord,
} from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Inquiries | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

interface InquiriesPageProps {
  searchParams: Promise<SearchParamsRecord>;
}

export default async function AdminInquiriesPage({
  searchParams,
}: InquiriesPageProps) {
  await connection();
  const actor = await requireAdminPagePermission(PERMISSIONS.INQUIRY_READ);
  const rawParams = await searchParams;
  const params = readSearchParamObject(rawParams);
  const parsed = adminInquiryListQuerySchema.safeParse({
    status: readSingleSearchParam(rawParams.status),
    q: readSingleSearchParam(rawParams.q),
    page: readSingleSearchParam(rawParams.page),
    limit: readSingleSearchParam(rawParams.limit),
  });
  const query = parsed.success ? parsed.data : { page: 1, limit: 20 };
  const inquiries = await listAdminInquiries(actor, query);

  return (
    <div>
      <PageHeader
        title="Inquiries"
        description="Review contact inquiries submitted through the public form. Status changes record the acting admin and timestamp."
      />

      <form
        method="get"
        className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="q" className="mb-1 block text-xs font-medium text-slate-700">
            Search name, email, subject, or company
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
            <option value="NEW">New</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="RESPONDED">Responded</option>
            <option value="CLOSED">Closed</option>
            <option value="SPAM">Spam</option>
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
        {inquiries.total} inquir{inquiries.total === 1 ? "y" : "ies"} found
      </p>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">From</th>
              <th className="px-4 py-3 font-semibold">Subject</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Received</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {inquiries.items.length === 0 ? (
              <EmptyTableRow colSpan={5}>
                No inquiries match the current filter.
              </EmptyTableRow>
            ) : (
              inquiries.items.map((inquiry) => (
                <tr key={inquiry.id} className="align-top">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-slate-900">{inquiry.name}</p>
                    <p className="text-xs text-slate-500">{inquiry.email}</p>
                    {inquiry.company && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        {inquiry.company}
                      </p>
                    )}
                  </td>
                  <td className="max-w-xs px-4 py-4">
                    <Link
                      href={`/admin/inquiries/${inquiry.id}`}
                      className="font-medium text-slate-900 hover:text-brand-hover"
                    >
                      {inquiry.subject}
                    </Link>
                  </td>
                  <td className="px-4 py-4">
                    <InquiryStatusBadge status={inquiry.status} />
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600">
                    {formatDateTime(inquiry.createdAt)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Link
                      href={`/admin/inquiries/${inquiry.id}`}
                      className="text-sm font-semibold text-brand hover:text-brand-hover"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={inquiries.page}
        totalPages={inquiries.totalPages}
        basePath="/admin/inquiries"
        searchParams={params}
      />
    </div>
  );
}
