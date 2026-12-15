import { prisma } from "@/lib/db";
import type { AccessActor } from "@/modules/auth/domain/authorization";
import { requirePermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { recordAuditEvent } from "@/modules/audit/application/record-audit-event";
import type {
  AdminCategoryRecord,
  AdminTechnologyRecord,
} from "@/modules/portfolio/domain/admin-project";
import {
  createCategoryRecord,
  createTechnologyRecord,
  findAdminCategories,
  findAdminCategoryOptions,
  findAdminTechnologies,
  findAdminTechnologyOptions,
  findCategoryIdBySlug,
  findTechnologyIdBySlug,
  updateCategoryRecord,
  updateTechnologyRecord,
} from "@/modules/portfolio/infrastructure/admin-project-repository";
import {
  categoryUpdateSchema,
  categoryWriteSchema,
  technologyUpdateSchema,
  technologyWriteSchema,
  type CategoryWriteInput,
  type TechnologyWriteInput,
} from "@/modules/portfolio/validation/admin-project";

export class TaxonomyNotFoundError extends Error {
  constructor() {
    super("The selected item could not be found.");
    this.name = "TaxonomyNotFoundError";
  }
}

export class TaxonomySlugConflictError extends Error {
  constructor() {
    super("An item with this slug already exists.");
    this.name = "TaxonomySlugConflictError";
  }
}

export async function listAdminCategories(
  actor: AccessActor,
): Promise<AdminCategoryRecord[]> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_CATEGORY_READ);
  return findAdminCategories();
}

export async function listAdminCategoryOptions(
  actor: AccessActor,
): Promise<Array<{ id: string; name: string; slug: string }>> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_CATEGORY_READ);
  return findAdminCategoryOptions();
}

export async function listAdminTechnologyOptions(
  actor: AccessActor,
): Promise<Array<{ id: string; name: string; slug: string }>> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_TECHNOLOGY_READ);
  return findAdminTechnologyOptions();
}

export async function listAdminTechnologies(
  actor: AccessActor,
): Promise<AdminTechnologyRecord[]> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_TECHNOLOGY_READ);
  return findAdminTechnologies();
}

export async function createAdminCategory(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string; slug: string }> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_CATEGORY_CREATE);
  const data: CategoryWriteInput = categoryWriteSchema.parse(input);

  if (await findCategoryIdBySlug(data.slug)) {
    throw new TaxonomySlugConflictError();
  }

  return prisma.$transaction(async (transaction) => {
    const category = await createCategoryRecord(data, transaction);

    await recordAuditEvent(
      {
        action: "CATEGORY_CREATED",
        entityType: "ProjectCategory",
        entityId: category.id,
        actorId: actor.id,
        metadata: { slug: category.slug },
      },
      transaction,
    );

    return category;
  });
}

export async function updateAdminCategory(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string; slug: string }> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_CATEGORY_UPDATE);
  const { id, ...data } = categoryUpdateSchema.parse(input);
  const slugOwner = await findCategoryIdBySlug(data.slug);

  if (slugOwner && slugOwner.id !== id) {
    throw new TaxonomySlugConflictError();
  }

  return prisma.$transaction(async (transaction) => {
    const category = await updateCategoryRecord(id, data, transaction);

    await recordAuditEvent(
      {
        action: "CATEGORY_UPDATED",
        entityType: "ProjectCategory",
        entityId: category.id,
        actorId: actor.id,
        metadata: { slug: category.slug },
      },
      transaction,
    );

    return category;
  });
}

export async function createAdminTechnology(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string; slug: string }> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_TECHNOLOGY_CREATE);
  const data: TechnologyWriteInput = technologyWriteSchema.parse(input);

  if (await findTechnologyIdBySlug(data.slug)) {
    throw new TaxonomySlugConflictError();
  }

  return prisma.$transaction(async (transaction) => {
    const technology = await createTechnologyRecord(data, transaction);

    await recordAuditEvent(
      {
        action: "TECHNOLOGY_CREATED",
        entityType: "Technology",
        entityId: technology.id,
        actorId: actor.id,
        metadata: { slug: technology.slug },
      },
      transaction,
    );

    return technology;
  });
}

export async function updateAdminTechnology(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string; slug: string }> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_TECHNOLOGY_UPDATE);
  const { id, ...data } = technologyUpdateSchema.parse(input);
  const slugOwner = await findTechnologyIdBySlug(data.slug);

  if (slugOwner && slugOwner.id !== id) {
    throw new TaxonomySlugConflictError();
  }

  return prisma.$transaction(async (transaction) => {
    const technology = await updateTechnologyRecord(id, data, transaction);

    await recordAuditEvent(
      {
        action: "TECHNOLOGY_UPDATED",
        entityType: "Technology",
        entityId: technology.id,
        actorId: actor.id,
        metadata: { slug: technology.slug },
      },
      transaction,
    );

    return technology;
  });
}
