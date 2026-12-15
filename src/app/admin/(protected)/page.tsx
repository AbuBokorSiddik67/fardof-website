import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import {
  InquiryStatusBadge,
  PageHeader,
  formatDateTime,
  formatEnumLabel,
} from "@/components/admin/display";
import { Card } from "@/components/ui";
import { requireAdminActor } from "@/modules/auth/application/current-actor";
import { hasPermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { getDashboardOverview } from "@/modules/admin/application/dashboard-overview";

export const metadata: Metadata = {
  title: "Dashboard | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

interface StatCardProps {
  label: string;
  value: number;
  hint?: string;
  href?: string;
}

function StatCard({ label, value, hint, href }: StatCardProps) {
  const content = (
    <Card className="h-full" hoverEffect={Boolean(href)}>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </Card>
  );

  if (!href) return content;

  return (
    <Link href={href} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2">
      {content}
    </Link>
  );
}

export default async function AdminDashboardPage() {
  await connection();

  const actor = await requireAdminActor();
  const overview = await getDashboardOverview(actor);

  const canCreateProject = hasPermission(actor, PERMISSIONS.PORTFOLIO_CREATE);
  const canManageCategories = hasPermission(
    actor,
    PERMISSIONS.PORTFOLIO_CATEGORY_READ,
  );
  const canCreateService = hasPermission(actor, PERMISSIONS.SERVICE_CREATE);
  const canUploadMedia = hasPermission(actor, PERMISSIONS.MEDIA_UPLOAD);

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Admin CMS"
        title={`Welcome back, ${actor.name ?? "Admin"}`}
        description="Manage services, portfolio case studies, inquiries, media, and access from one place. Every action is authorized on the server and recorded in the audit log."
      />

      <section aria-labelledby="overview-heading">
        <h2 id="overview-heading" className="mb-4 text-lg font-bold text-slate-900">
          Content overview
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {overview.projects && (
            <>
              <StatCard
                label="Published projects"
                value={overview.projects.published}
                hint={`${overview.projects.draft} drafts · ${overview.projects.featured} featured`}
                href="/admin/portfolio"
              />
            </>
          )}
          {overview.services && (
            <StatCard
              label="Published services"
              value={overview.services.published}
              hint={`${overview.services.draft} drafts`}
              href="/admin/services"
            />
          )}
          {overview.inquiries && (
            <StatCard
              label="Open inquiries"
              value={overview.inquiries.new}
              hint={`${overview.inquiries.total} total received`}
              href="/admin/inquiries"
            />
          )}
          {overview.mediaCount !== null && (
            <StatCard
              label="Media assets"
              value={overview.mediaCount}
              hint="Images available for portfolio"
              href="/admin/media"
            />
          )}
          {overview.userCount !== null && (
            <StatCard
              label="Admin users"
              value={overview.userCount}
              hint="Active and inactive accounts"
              href="/admin/users"
            />
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {overview.recentInquiries && (
          <Card>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-slate-900">
                Recent inquiries
              </h2>
              <Link
                href="/admin/inquiries"
                className="text-sm font-semibold text-brand hover:text-brand-hover"
              >
                View all
              </Link>
            </div>

            {overview.recentInquiries.length === 0 ? (
              <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
                No inquiries have been submitted yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {overview.recentInquiries.map((inquiry) => (
                  <li key={inquiry.id} className="py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/admin/inquiries/${inquiry.id}`}
                          className="block truncate text-sm font-semibold text-slate-900 hover:text-brand-hover"
                        >
                          {inquiry.subject}
                        </Link>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {inquiry.name} · {inquiry.email}
                        </p>
                      </div>
                      <InquiryStatusBadge status={inquiry.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {formatDateTime(inquiry.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}

        {overview.recentAudit && (
          <Card>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-slate-900">
                Recent activity
              </h2>
              <Link
                href="/admin/audit"
                className="text-sm font-semibold text-brand hover:text-brand-hover"
              >
                View audit log
              </Link>
            </div>

            {overview.recentAudit.length === 0 ? (
              <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
                No audit events have been recorded yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {overview.recentAudit.map((event) => (
                  <li key={event.id} className="py-3">
                    <p className="text-sm font-semibold text-slate-900">
                      {formatEnumLabel(event.action)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {event.entityType}
                      {event.actor
                        ? ` · ${event.actor.name ?? event.actor.email}`
                        : " · System"}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {formatDateTime(event.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}
      </div>

      <section aria-labelledby="quick-links-heading">
        <h2
          id="quick-links-heading"
          className="mb-4 text-lg font-bold text-slate-900"
        >
          Quick actions
        </h2>
        <div className="flex flex-wrap gap-3">
          {canCreateProject && (
            <Link
              href="/admin/portfolio/new"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Add portfolio project
            </Link>
          )}
          {canManageCategories && (
            <Link
              href="/admin/portfolio/categories"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Manage categories
            </Link>
          )}
          {canCreateService && (
            <Link
              href="/admin/services/new"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Add service
            </Link>
          )}
          {canUploadMedia && (
            <Link
              href="/admin/media"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Upload media
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
