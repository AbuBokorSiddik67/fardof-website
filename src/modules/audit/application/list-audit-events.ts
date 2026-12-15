import type { AccessActor } from "@/modules/auth/domain/authorization";
import { requirePermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import {
  findAdminAuditEvents,
  type AdminAuditListResult,
} from "@/modules/audit/infrastructure/audit-repository";
import { adminAuditListQuerySchema } from "@/modules/audit/validation/admin-audit-query";

export async function listAdminAuditEvents(
  actor: AccessActor,
  input: unknown,
): Promise<AdminAuditListResult> {
  requirePermission(actor, PERMISSIONS.AUDIT_READ);
  const query = adminAuditListQuerySchema.parse(input);

  return findAdminAuditEvents({
    action: query.action,
    entityType: query.entityType,
    page: query.page,
    limit: query.limit,
  });
}
