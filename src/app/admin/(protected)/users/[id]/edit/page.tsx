import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  PageHeader,
  formatDateTime,
  formatEnumLabel,
} from "@/components/admin/display";
import { UserForm } from "@/components/admin/UserForms";
import { Card } from "@/components/ui";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import {
  getAdminUser,
  listAssignableRoles,
} from "@/modules/users/application/admin-user-use-cases";

export const metadata: Metadata = {
  title: "Edit admin user | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

interface EditUserPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditUserPage({ params }: EditUserPageProps) {
  await connection();
  const { id } = await params;
  const actor = await requireAdminPagePermission(PERMISSIONS.USER_MANAGE);
  const [user, roles] = await Promise.all([
    getAdminUser(actor, id),
    listAssignableRoles(actor),
  ]);

  if (!user) {
    notFound();
  }

  return (
    <div>
      <PageHeader
        title={user.name ?? user.email}
        description={`Editing account ${user.email}`}
      >
        <Link
          href="/admin/users"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Back to users
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <UserForm
            initial={{
              id: user.id,
              name: user.name ?? "",
              email: user.email,
              isActive: user.isActive,
              roleNames: user.roleNames,
            }}
            roles={roles.map((role) => ({
              name: role.name,
              label: formatEnumLabel(role.name),
            }))}
          />
        </Card>

        <Card className="h-fit bg-slate-50">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-900">
            Account details
          </h2>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="text-slate-500">Created</dt>
              <dd className="text-slate-900">
                {formatDateTime(user.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Last updated</dt>
              <dd className="text-slate-900">
                {formatDateTime(user.updatedAt)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Password</dt>
              <dd className="text-slate-900">
                {user.hasPassword ? "Set" : "Not set"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Roles</dt>
              <dd className="text-slate-900">
                {user.roleNames.map(formatEnumLabel).join(", ")}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-slate-600">
            At least one active Super Admin must always remain. You cannot
            deactivate your own account.
          </p>
        </Card>
      </div>
    </div>
  );
}
