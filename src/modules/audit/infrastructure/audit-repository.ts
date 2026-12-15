import type { Prisma } from "@generated/prisma/client";
import { prisma } from "@/lib/db";
import type {
  AuditAction,
  AuditEntityType,
  AuditMetadata,
} from "@/modules/audit/domain/audit";

export interface AdminAuditEvent {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Prisma.JsonValue | null;
  createdAt: Date;
  actor: { id: string; name: string | null; email: string } | null;
}

export interface AdminAuditListResult {
  items: AdminAuditEvent[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminAuditFilters {
  action?: AuditAction;
  entityType?: AuditEntityType;
  page: number;
  limit: number;
}

export interface CreateAuditEventData {
  action: AuditAction;
  entityType: AuditEntityType;
  entityId?: string;
  actorId?: string;
  metadata?: AuditMetadata;
}

export async function findAdminAuditEvents(
  filters: AdminAuditFilters,
): Promise<AdminAuditListResult> {
  const where: Prisma.AuditLogWhereInput = {
    ...(filters.action ? { action: filters.action } : {}),
    ...(filters.entityType ? { entityType: filters.entityType } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      select: {
        id: true,
        action: true,
        entityType: true,
        entityId: true,
        metadata: true,
        createdAt: true,
        actor: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return {
    items,
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages: total === 0 ? 0 : Math.ceil(total / filters.limit),
  };
}

export async function createAuditEvent(
  data: CreateAuditEventData,
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; createdAt: Date }> {
  return db.auditLog.create({
    data: {
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId ?? null,
      actorId: data.actorId ?? null,
      metadata: data.metadata,
    },
    select: { id: true, createdAt: true },
  });
}
