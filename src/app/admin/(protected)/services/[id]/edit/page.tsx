import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { serviceStatusAction } from "@/app/admin/(protected)/services/actions";
import { AdminActionForm } from "@/components/admin/AdminActionForm";
import { ContentStatusBadge, PageHeader, formatDateTime } from "@/components/admin/display";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { hasPermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { getAdminService } from "@/modules/services/application/admin-service-use-cases";

export const metadata: Metadata = {
  title: "Edit service | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

interface EditServicePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditServicePage({ params }: EditServicePageProps) {
  await connection();
  const { id } = await params;
  const actor = await requireAdminPagePermission(PERMISSIONS.SERVICE_READ);
  const service = await getAdminService(actor, id);

  if (!service) {
    notFound();
  }

  const canPublish = hasPermission(actor, PERMISSIONS.SERVICE_PUBLISH);
  const canArchive = hasPermission(actor, PERMISSIONS.SERVICE_ARCHIVE);
  const isArchived = service.status === "ARCHIVED";

  return (
    <div>
      <PageHeader
        title={service.title}
        description={`Editing /services/${service.slug}`}
      >
        <Link
          href="/admin/services"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Back to services
        </Link>
      </PageHeader>

      <div className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <ContentStatusBadge status={service.status} />
          <span className="text-xs text-slate-500">
            Last updated {formatDateTime(service.updatedAt)}
          </span>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          {!isArchived && canPublish && (
            <AdminActionForm
              key="publish-state"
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
            />
          )}
          {canArchive && (
            <AdminActionForm
              key="archive"
              action={serviceStatusAction}
              hiddenFields={{ id: service.id, action: "archive" }}
              label="Archive"
              pendingLabel="Archiving…"
              variant="ghost"
              disabled={isArchived}
              confirmMessage="Archive this service? It will no longer appear publicly."
            />
          )}
        </div>
      </div>

      <ServiceForm
        initial={{
          id: service.id,
          title: service.title,
          slug: service.slug,
          summary: service.summary,
          description: service.description,
          icon: service.icon ?? "",
          sortOrder: service.sortOrder,
          seoTitle: service.seoTitle ?? "",
          seoDescription: service.seoDescription ?? "",
        }}
      />
    </div>
  );
}
