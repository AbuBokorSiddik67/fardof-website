import { prisma } from "@/lib/db";
import { recordAuditEvent } from "@/modules/audit/application/record-audit-event";
import { hasPermission, type AccessActor } from "@/modules/auth/domain/authorization";
import {
  PERMISSIONS,
  type PermissionKey,
} from "@/modules/auth/domain/permissions";
import type { ContentStatus } from "@/modules/shared/domain/content-status";
import {
  createServiceRecord,
  findAdminServiceById,
  findAdminServices,
  findServiceIdBySlug,
  setServiceStatusRecord,
  updateServiceRecord,
  type AdminServiceListResult,
  type AdminServiceRecord,
} from "@/modules/services/infrastructure/admin-service-repository";
import {
  adminServiceListQuerySchema,
  serviceStatusActionSchema,
  type ServiceStatusAction,
} from "@/modules/services/validation/admin-service";
import {
  serviceCreateSchema,
  type ServiceCreateInput,
} from "@/modules/services/validation/service";

export class ServiceNotFoundError extends Error {
  constructor() {
    super("The service could not be found.");
    this.name = "ServiceNotFoundError";
  }
}

export class ServiceSlugConflictError extends Error {
  constructor() {
    super("A service with this slug already exists.");
    this.name = "ServiceSlugConflictError";
  }
}

export class ServicePermissionError extends Error {
  constructor() {
    super("You do not have permission to perform this action.");
    this.name = "ServicePermissionError";
  }
}

function assertPermission(
  actor: AccessActor,
  permission: PermissionKey,
): void {
  if (!hasPermission(actor, permission)) {
    throw new ServicePermissionError();
  }
}

export async function listAdminServices(
  actor: AccessActor,
  input: unknown,
): Promise<AdminServiceListResult> {
  assertPermission(actor, PERMISSIONS.SERVICE_READ);
  const query = adminServiceListQuerySchema.parse(input);

  return findAdminServices({
    status: query.status as ContentStatus | undefined,
    query: query.q,
    page: query.page,
    limit: query.limit,
  });
}

export async function getAdminService(
  actor: AccessActor,
  id: string,
): Promise<AdminServiceRecord | null> {
  assertPermission(actor, PERMISSIONS.SERVICE_READ);
  return findAdminServiceById(id);
}

export async function createAdminService(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string; slug: string }> {
  assertPermission(actor, PERMISSIONS.SERVICE_CREATE);
  const data = serviceCreateSchema.parse(input);

  if (await findServiceIdBySlug(data.slug)) {
    throw new ServiceSlugConflictError();
  }

  return prisma.$transaction(async (transaction) => {
    const service = await createServiceRecord(data, transaction);

    await recordAuditEvent(
      {
        action: "SERVICE_CREATED",
        entityType: "Service",
        entityId: service.id,
        actorId: actor.id,
        metadata: { slug: service.slug, status: "DRAFT" },
      },
      transaction,
    );

    return service;
  });
}

export async function updateAdminService(
  actor: AccessActor,
  id: string,
  input: unknown,
): Promise<{ id: string; slug: string }> {
  assertPermission(actor, PERMISSIONS.SERVICE_UPDATE);
  const data: ServiceCreateInput = serviceCreateSchema.parse(input);
  const existing = await findAdminServiceById(id);

  if (!existing) {
    throw new ServiceNotFoundError();
  }

  const slugOwner = await findServiceIdBySlug(data.slug);

  if (slugOwner && slugOwner.id !== id) {
    throw new ServiceSlugConflictError();
  }

  return prisma.$transaction(async (transaction) => {
    const service = await updateServiceRecord(id, data, transaction);

    await recordAuditEvent(
      {
        action: "SERVICE_UPDATED",
        entityType: "Service",
        entityId: service.id,
        actorId: actor.id,
        metadata: { slug: service.slug },
      },
      transaction,
    );

    return service;
  });
}

export async function changeAdminServiceStatus(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string; slug: string; status: ContentStatus }> {
  const { id, action } = serviceStatusActionSchema.parse(input) as {
    id: string;
    action: ServiceStatusAction;
  };

  if (action === "archive") {
    assertPermission(actor, PERMISSIONS.SERVICE_ARCHIVE);
  } else {
    assertPermission(actor, PERMISSIONS.SERVICE_PUBLISH);
  }

  const existing = await findAdminServiceById(id);

  if (!existing) {
    throw new ServiceNotFoundError();
  }

  const nextStatus: ContentStatus =
    action === "publish"
      ? "PUBLISHED"
      : action === "unpublish"
        ? "DRAFT"
        : "ARCHIVED";
  const archivedAt = action === "archive" ? new Date() : null;

  return prisma.$transaction(async (transaction) => {
    const service = await setServiceStatusRecord(
      id,
      nextStatus,
      archivedAt,
      transaction,
    );

    await recordAuditEvent(
      {
        action:
          action === "publish"
            ? "SERVICE_PUBLISHED"
            : action === "unpublish"
              ? "SERVICE_UNPUBLISHED"
              : "SERVICE_ARCHIVED",
        entityType: "Service",
        entityId: service.id,
        actorId: actor.id,
        metadata: { from: existing.status, to: nextStatus },
      },
      transaction,
    );

    return service;
  });
}
