import type { Metadata } from "next";
import Link from "next/link";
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
import { hasPermission } from "@/modules/auth/domain/authorization";
import {
  PERMISSIONS,
  ROLE_NAMES,
} from "@/modules/auth/domain/permissions";
import { listAdminUsers } from "@/modules/users/application/admin-user-use-cases";
import { adminUserListQuerySchema } from "@/modules/users/validation/admin-user";
import {
  readSearchParamObject,
  readSingleSearchParam,
  type SearchParamsRecord,
} from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Admin users | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

interface UsersPageProps {
  searchParams: Promise<SearchParamsRecord>;
}

export default async function AdminUsersPage({ searchParams }: UsersPageProps) {
  await connection();
  const actor = await requireAdminPagePermission(PERMISSIONS.USER_READ);
  const rawParams = await searchParams;
  const params = readSearchParamObject(rawParams);
  const parsed = adminUserListQuerySchema.safeParse({
    q: readSingleSearchParam(rawParams.q),
    page: readSingleSearchParam(rawParams.page),
    limit: readSingleSearchParam(rawParams.limit),
  });
  const query = parsed.success ? parsed.data : { page: 1, limit: 20 };
  const users = await listAdminUsers(actor, query);
  const canManage = hasPermission(actor, PERMISSIONS.USER_MANAGE);

  return (
    <div>
      <PageHeader
        title="Admin users"
        description="Manage who can sign in to the CMS and which roles they hold. Public registration is not available."
        action={canManage ? { href: "/admin/users/new", label: "Add user" } : undefined}
      >
        <Link
          href="/admin/roles"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Roles &amp; permissions
        </Link>
      </PageHeader>

      <form
        method="get"
        className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="q" className="mb-1 block text-xs font-medium text-slate-700">
            Search name or email
          </label>
          <input
            id="q"
            name="q"
            defaultValue={params.q ?? ""}
            maxLength={120}
            className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
        >
          Search
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">User</th>
              <th className="px-4 py-3 font-semibold">Roles</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Created</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.items.length === 0 ? (
              <EmptyTableRow colSpan={5}>
                No admin users match the current filter.
              </EmptyTableRow>
            ) : (
              users.items.map((user) => (
                <tr key={user.id} className="align-top">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-slate-900">
                      {user.name ?? "Unnamed admin"}
                    </p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1">
                      {user.roles.map((role) => (
                        <Badge
                          key={role}
                          variant={
                            role === ROLE_NAMES.SUPER_ADMIN ? "brand" : "slate"
                          }
                        >
                          {formatEnumLabel(role)}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <Badge variant={user.isActive ? "green" : "slate"}>
                      {user.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600">
                    {formatDateTime(user.createdAt)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    {canManage ? (
                      <Link
                        href={`/admin/users/${user.id}/edit`}
                        className="text-sm font-semibold text-brand hover:text-brand-hover"
                      >
                        Edit
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-400">View only</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={users.page}
        totalPages={users.totalPages}
        basePath="/admin/users"
        searchParams={params}
      />
    </div>
  );
}
