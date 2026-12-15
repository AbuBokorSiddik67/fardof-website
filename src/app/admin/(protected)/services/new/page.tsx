import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { PageHeader } from "@/components/admin/display";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";

export const metadata: Metadata = {
  title: "New service | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

export default async function NewServicePage() {
  await connection();
  await requireAdminPagePermission(PERMISSIONS.SERVICE_CREATE);

  return (
    <div>
      <PageHeader
        title="Add service"
        description="Create a new service. It starts as a draft and only appears publicly after it is published by someone with publishing permission."
      >
        <Link
          href="/admin/services"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Back to services
        </Link>
      </PageHeader>

      <ServiceForm
        initial={{
          title: "",
          slug: "",
          summary: "",
          description: "",
          icon: "",
          sortOrder: 0,
          seoTitle: "",
          seoDescription: "",
        }}
      />
    </div>
  );
}
