import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { PageHeader, formatEnumLabel } from "@/components/admin/display";
import { RolePermissionsForm } from "@/components/admin/UserForms";
import { Badge, Card } from "@/components/ui";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { hasPermission } from "@/modules/auth/domain/authorization";
import {
  PERMISSIONS,
  ROLE_NAMES,
} from "@/modules/auth/domain/permissions";
import {
  listAdminRoles,
  listPermissionOptions,
} from "@/modules/users/application/admin-user-use-cases";

export const metadata: Metadata = {
  title: "Roles and permissions | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

export default async function AdminRolesPage() {
  await connection();
  const actor = await requireAdminPagePermission(PERMISSIONS.ROLE_READ);
  const [roles, permissions] = await Promise.all([
    listAdminRoles(actor),
    listPermissionOptions(actor),
  ]);
  const canManage = hasPermission(actor, PERMISSIONS.ROLE_MANAGE);

  return (
    <div>
      <PageHeader
        title="Roles &amp; permissions"
        description="Permissions are enforced on the server for every protected read and mutation. Publishing and security administration are intentionally separate."
      >
        <Link
          href="/admin/users"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Back to users
        </Link>
      </PageHeader>

      <ul className="space-y-6">
        {roles.map((role) => {
          const locked = role.name === ROLE_NAMES.SUPER_ADMIN;

          return (
            <li key={role.id}>
              <Card>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {formatEnumLabel(role.name)}
                    </h2>
                    <p className="text-sm text-slate-600">
                      {role.description ?? "No description provided."}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="slate">
                      {role.userCount} user{role.userCount === 1 ? "" : "s"}
                    </Badge>
                    <Badge variant="brand">
                      {role.permissionKeys.length} permission
                      {role.permissionKeys.length === 1 ? "" : "s"}
                    </Badge>
                  </div>
                </div>

                {locked ? (
                  <div>
                    <p className="mb-3 rounded-lg border border-brand-border bg-brand-soft px-3 py-2 text-xs text-brand-dark">
                      The Super Admin role always holds every permission and
                      cannot be reduced. This prevents an accidental lockout.
                    </p>
                    <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
                      {role.permissionKeys.map((key) => (
                        <li
                          key={key}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700"
                        >
                          {key}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : canManage ? (
                  <RolePermissionsForm
                    roleName={role.name}
                    permissionKeys={role.permissionKeys}
                    permissions={permissions.map((permission) => ({
                      key: permission.key,
                      description: permission.description,
                    }))}
                  />
                ) : (
                  <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    {role.permissionKeys.map((key) => (
                      <li
                        key={key}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700"
                      >
                        {key}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
