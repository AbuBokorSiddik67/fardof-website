import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { PageHeader, formatEnumLabel } from "@/components/admin/display";
import { UserForm } from "@/components/admin/UserForms";
import { Card } from "@/components/ui";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { listAssignableRoles } from "@/modules/users/application/admin-user-use-cases";

export const metadata: Metadata = {
  title: "New admin user | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

export default async function NewUserPage() {
  await connection();
  const actor = await requireAdminPagePermission(PERMISSIONS.USER_MANAGE);
  const roles = await listAssignableRoles(actor);

  return (
    <div>
      <PageHeader
        title="Add admin user"
        description="Create a CMS account with a temporary password. Share the password securely and change it after first sign-in."
      >
        <Link
          href="/admin/users"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Back to users
        </Link>
      </PageHeader>

      <Card className="max-w-3xl">
        <UserForm
          roles={roles.map((role) => ({
            name: role.name,
            label: formatEnumLabel(role.name),
          }))}
        />
      </Card>
    </div>
  );
}
