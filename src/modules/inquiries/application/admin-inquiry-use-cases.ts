import { prisma } from "@/lib/db";
import type { AccessActor } from "@/modules/auth/domain/authorization";
import { requirePermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { recordAuditEvent } from "@/modules/audit/application/record-audit-event";
import {
  findAdminInquiries,
  findAdminInquiryById,
  setInquiryStatusRecord,
  type AdminInquiryDetail,
  type AdminInquiryListResult,
} from "@/modules/inquiries/infrastructure/admin-inquiry-repository";
import {
  adminInquiryListQuerySchema,
  inquiryStatusUpdateSchema,
} from "@/modules/inquiries/validation/admin-inquiry";

export class InquiryNotFoundError extends Error {
  constructor() {
    super("The inquiry could not be found.");
    this.name = "InquiryNotFoundError";
  }
}

export async function listAdminInquiries(
  actor: AccessActor,
  input: unknown,
): Promise<AdminInquiryListResult> {
  requirePermission(actor, PERMISSIONS.INQUIRY_READ);
  const query = adminInquiryListQuerySchema.parse(input);

  return findAdminInquiries({
    status: query.status,
    query: query.q,
    page: query.page,
    limit: query.limit,
  });
}

export async function getAdminInquiry(
  actor: AccessActor,
  id: string,
): Promise<AdminInquiryDetail | null> {
  requirePermission(actor, PERMISSIONS.INQUIRY_READ);
  return findAdminInquiryById(id);
}

export async function changeInquiryStatus(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string; status: string }> {
  requirePermission(actor, PERMISSIONS.INQUIRY_UPDATE);
  const data = inquiryStatusUpdateSchema.parse(input);
  const existing = await findAdminInquiryById(data.id);

  if (!existing) {
    throw new InquiryNotFoundError();
  }

  return prisma.$transaction(async (transaction) => {
    const inquiry = await setInquiryStatusRecord(
      data.id,
      data.status,
      actor.id,
      transaction,
    );

    await recordAuditEvent(
      {
        action: "INQUIRY_STATUS_CHANGED",
        entityType: "Inquiry",
        entityId: inquiry.id,
        actorId: actor.id,
        metadata: { from: existing.status, to: data.status },
      },
      transaction,
    );

    return inquiry;
  });
}
