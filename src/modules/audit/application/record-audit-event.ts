import type { Prisma } from "@generated/prisma/client";
import { prisma } from "@/lib/db";
import { auditEventInputSchema } from "@/modules/audit/validation/audit";
import { createAuditEvent } from "@/modules/audit/infrastructure/audit-repository";

/**
 * Validate and persist an audit event. Pass a transaction client when the
 * audit record must commit atomically with the business mutation.
 */
export async function recordAuditEvent(
  input: unknown,
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; createdAt: Date }> {
  const event = auditEventInputSchema.parse(input);

  return createAuditEvent(
    {
      action: event.action,
      entityType: event.entityType,
      entityId: event.entityId,
      actorId: event.actorId,
      metadata: event.metadata,
    },
    db,
  );
}
