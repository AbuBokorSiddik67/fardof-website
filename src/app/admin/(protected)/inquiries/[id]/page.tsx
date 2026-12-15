import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  InquiryStatusBadge,
  PageHeader,
  formatDateTime,
} from "@/components/admin/display";
import { InquiryStatusForm } from "@/components/admin/InquiryStatusForm";
import { Card } from "@/components/ui";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { hasPermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { getAdminInquiry } from "@/modules/inquiries/application/admin-inquiry-use-cases";

export const metadata: Metadata = {
  title: "Inquiry detail | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

interface InquiryDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function InquiryDetailPage({
  params,
}: InquiryDetailPageProps) {
  await connection();
  const { id } = await params;
  const actor = await requireAdminPagePermission(PERMISSIONS.INQUIRY_READ);
  const inquiry = await getAdminInquiry(actor, id);

  if (!inquiry) {
    notFound();
  }

  const canUpdate = hasPermission(actor, PERMISSIONS.INQUIRY_UPDATE);

  return (
    <div>
      <PageHeader title={inquiry.subject} description="Inquiry detail">
        <Link
          href="/admin/inquiries"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Back to inquiries
        </Link>
        <a
          href={`mailto:${inquiry.email}`}
          className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
        >
          Reply by email
        </a>
      </PageHeader>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="flex flex-wrap items-center gap-3">
              <InquiryStatusBadge status={inquiry.status} />
              <span className="text-xs text-slate-500">
                Received {formatDateTime(inquiry.createdAt)}
              </span>
            </div>
            <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Name
                </dt>
                <dd className="mt-1 text-sm text-slate-900">{inquiry.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Email
                </dt>
                <dd className="mt-1 break-all text-sm text-slate-900">
                  {inquiry.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Company
                </dt>
                <dd className="mt-1 text-sm text-slate-900">
                  {inquiry.company ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Interested service
                </dt>
                <dd className="mt-1 text-sm text-slate-900">
                  {inquiry.service ? inquiry.service.title : "—"}
                </dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-slate-200 pt-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Message
              </h2>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-800">
                {inquiry.message}
              </p>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          {canUpdate && (
            <Card>
              <h2 className="text-lg font-bold text-slate-900">
                Update status
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Changes record your account and the current timestamp.
              </p>
              <div className="mt-4">
                <InquiryStatusForm id={inquiry.id} status={inquiry.status} />
              </div>
            </Card>
          )}

          <Card>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-900">
              Status history
            </h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="text-slate-500">Last updated</dt>
                <dd className="text-slate-900">
                  {inquiry.statusUpdatedAt
                    ? formatDateTime(inquiry.statusUpdatedAt)
                    : "Not updated yet"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Updated by</dt>
                <dd className="text-slate-900">
                  {inquiry.statusUpdatedBy
                    ? `${inquiry.statusUpdatedBy.name ?? inquiry.statusUpdatedBy.email}`
                    : "—"}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
