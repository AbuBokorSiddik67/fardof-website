import { prisma } from "@/lib/db";
import type { AccessActor } from "@/modules/auth/domain/authorization";
import { requirePermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { recordAuditEvent } from "@/modules/audit/application/record-audit-event";
import { findMediaAssetById } from "@/modules/media/infrastructure/media-repository";
import {
  projectPublishBlockers,
  type AdminProjectListResult,
  type AdminProjectRecord,
} from "@/modules/portfolio/domain/admin-project";
import {
  addProjectImageRecord,
  countCategoriesByIds,
  countTechnologiesByIds,
  createProjectRecord,
  deleteProjectImageRecord,
  findAdminProjectById,
  findAdminProjectImages,
  findAdminProjects,
  findProjectIdBySlug,
  findProjectImageForProject,
  listProjectImageOrder,
  setProjectFeaturedRecord,
  setProjectStatusRecord,
  updateProjectImageRecord,
  updateProjectImageSortOrder,
  updateProjectRecord,
  type ProjectWriteData,
} from "@/modules/portfolio/infrastructure/admin-project-repository";
import {
  adminProjectListQuerySchema,
  projectImageCreateSchema,
  projectImageMoveSchema,
  projectImageRemoveSchema,
  projectImageUpdateSchema,
  projectStatusActionSchema,
  type ProjectStatusAction,
} from "@/modules/portfolio/validation/admin-project";
import { projectCreateSchema } from "@/modules/portfolio/validation/project";

export class ProjectNotFoundError extends Error {
  constructor() {
    super("The project could not be found.");
    this.name = "ProjectNotFoundError";
  }
}

export class ProjectSlugConflictError extends Error {
  constructor() {
    super("A project with this slug already exists.");
    this.name = "ProjectSlugConflictError";
  }
}

export class ProjectReferenceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProjectReferenceError";
  }
}

export class ProjectNotPublishableError extends Error {
  readonly blockers: string[];

  constructor(blockers: string[]) {
    super("The project is not ready to publish.");
    this.name = "ProjectNotPublishableError";
    this.blockers = blockers;
  }
}

export class ProjectImageNotFoundError extends Error {
  constructor() {
    super("The project image could not be found.");
    this.name = "ProjectImageNotFoundError";
  }
}

async function assertReferences(
  categoryIds: string[],
  technologyIds: string[],
): Promise<void> {
  const uniqueCategories = [...new Set(categoryIds)];
  const uniqueTechnologies = [...new Set(technologyIds)];

  const [categoryCount, technologyCount] = await Promise.all([
    countCategoriesByIds(uniqueCategories),
    countTechnologiesByIds(uniqueTechnologies),
  ]);

  if (categoryCount !== uniqueCategories.length) {
    throw new ProjectReferenceError("One or more selected categories are invalid.");
  }

  if (technologyCount !== uniqueTechnologies.length) {
    throw new ProjectReferenceError(
      "One or more selected technology tags are invalid.",
    );
  }
}

export async function listAdminProjects(
  actor: AccessActor,
  input: unknown,
): Promise<AdminProjectListResult> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_READ);
  const query = adminProjectListQuerySchema.parse(input);

  return findAdminProjects({
    status: query.status,
    projectType: query.projectType,
    query: query.q,
    page: query.page,
    limit: query.limit,
  });
}

export async function getAdminProject(
  actor: AccessActor,
  id: string,
): Promise<AdminProjectRecord | null> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_READ);
  return findAdminProjectById(id);
}

export async function getAdminProjectImages(
  actor: AccessActor,
  projectId: string,
) {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_READ);
  return findAdminProjectImages(projectId);
}

export async function createAdminProject(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string; slug: string }> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_CREATE);
  const data = projectCreateSchema.parse(input);

  if (await findProjectIdBySlug(data.slug)) {
    throw new ProjectSlugConflictError();
  }

  await assertReferences(data.categoryIds, data.technologyIds);

  // New projects always start unfeatured; featuring is a separate action.
  const writeData: ProjectWriteData = {
    title: data.title,
    slug: data.slug,
    projectType: data.projectType,
    summary: data.summary,
    overview: data.overview,
    challenge: data.challenge,
    solution: data.solution,
    features: data.features,
    outcome: data.outcome,
    clientName: data.clientName,
    clientDisclosureApproved: data.clientDisclosureApproved,
    liveDemoUrl: data.liveDemoUrl,
    repositoryUrl: data.repositoryUrl,
    isFeatured: false,
    seoTitle: data.seoTitle,
    seoDescription: data.seoDescription,
  };

  return prisma.$transaction(async (transaction) => {
    const project = await createProjectRecord(
      writeData,
      data.categoryIds,
      data.technologyIds,
      transaction,
    );

    await recordAuditEvent(
      {
        action: "PROJECT_CREATED",
        entityType: "Project",
        entityId: project.id,
        actorId: actor.id,
        metadata: {
          slug: project.slug,
          projectType: data.projectType,
          status: "DRAFT",
        },
      },
      transaction,
    );

    return project;
  });
}

export async function updateAdminProject(
  actor: AccessActor,
  id: string,
  input: unknown,
): Promise<{ id: string; slug: string }> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_UPDATE);
  const data = projectCreateSchema.parse(input);
  const existing = await findAdminProjectById(id);

  if (!existing) {
    throw new ProjectNotFoundError();
  }

  const slugOwner = await findProjectIdBySlug(data.slug);

  if (slugOwner && slugOwner.id !== id) {
    throw new ProjectSlugConflictError();
  }

  await assertReferences(data.categoryIds, data.technologyIds);

  const writeData: ProjectWriteData = {
    title: data.title,
    slug: data.slug,
    projectType: data.projectType,
    summary: data.summary,
    overview: data.overview,
    challenge: data.challenge,
    solution: data.solution,
    features: data.features,
    outcome: data.outcome,
    clientName: data.clientName,
    clientDisclosureApproved: data.clientDisclosureApproved,
    liveDemoUrl: data.liveDemoUrl,
    repositoryUrl: data.repositoryUrl,
    isFeatured: existing.isFeatured,
    seoTitle: data.seoTitle,
    seoDescription: data.seoDescription,
  };

  return prisma.$transaction(async (transaction) => {
    const project = await updateProjectRecord(
      id,
      writeData,
      data.categoryIds,
      data.technologyIds,
      transaction,
    );

    await recordAuditEvent(
      {
        action: "PROJECT_UPDATED",
        entityType: "Project",
        entityId: project.id,
        actorId: actor.id,
        metadata: { slug: project.slug, status: existing.status },
      },
      transaction,
    );

    return project;
  });
}

export async function changeAdminProjectStatus(
  actor: AccessActor,
  input: unknown,
): Promise<{
  id: string;
  slug: string;
  status: string;
  isFeatured: boolean;
}> {
  const parsed = projectStatusActionSchema.parse(input);
  const action: ProjectStatusAction = parsed.action;
  const existing = await findAdminProjectById(parsed.id);

  if (!existing) {
    throw new ProjectNotFoundError();
  }

  if (action === "publish" || action === "unpublish") {
    requirePermission(actor, PERMISSIONS.PORTFOLIO_PUBLISH);
  } else if (action === "archive") {
    requirePermission(actor, PERMISSIONS.PORTFOLIO_ARCHIVE);
  } else {
    requirePermission(actor, PERMISSIONS.PORTFOLIO_UPDATE);
  }

  if (action === "feature" || action === "unfeature") {
    const nextFeatured = action === "feature";

    return prisma.$transaction(async (transaction) => {
      const project = await setProjectFeaturedRecord(
        parsed.id,
        nextFeatured,
        transaction,
      );

      await recordAuditEvent(
        {
          action: nextFeatured ? "PROJECT_FEATURED" : "PROJECT_UNFEATURED",
          entityType: "Project",
          entityId: project.id,
          actorId: actor.id,
          metadata: { slug: project.slug },
        },
        transaction,
      );

      return { ...project, status: existing.status };
    });
  }

  if (action === "publish") {
    const blockers = projectPublishBlockers({
      title: existing.title,
      slug: existing.slug,
      projectType: existing.projectType,
      summary: existing.summary,
      overview: existing.overview,
      categoryCount: existing.categories.length,
      images: existing.images.map((image) => ({
        isCover: image.isCover,
        altText: image.altText,
      })),
    });

    if (blockers.length > 0) {
      throw new ProjectNotPublishableError(blockers);
    }
  }

  const nextStatus =
    action === "publish"
      ? "PUBLISHED"
      : action === "unpublish"
        ? "DRAFT"
        : "ARCHIVED";

  return prisma.$transaction(async (transaction) => {
    const project = await setProjectStatusRecord(
      parsed.id,
      nextStatus,
      action === "publish"
        ? {
            publishedAt: existing.publishedAt ?? new Date(),
            archivedAt: null,
          }
        : action === "archive"
          ? { archivedAt: new Date() }
          : {},
      transaction,
    );

    await recordAuditEvent(
      {
        action:
          action === "publish"
            ? "PROJECT_PUBLISHED"
            : action === "unpublish"
              ? "PROJECT_UNPUBLISHED"
              : "PROJECT_ARCHIVED",
        entityType: "Project",
        entityId: project.id,
        actorId: actor.id,
        metadata: { from: existing.status, to: nextStatus },
      },
      transaction,
    );

    return project;
  });
}

export async function addProjectImage(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string }> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_UPDATE);
  const data = projectImageCreateSchema.parse(input);
  const project = await findAdminProjectById(data.projectId);

  if (!project) {
    throw new ProjectNotFoundError();
  }

  const media = await findMediaAssetById(data.mediaAssetId);

  if (!media) {
    throw new ProjectReferenceError("The selected media asset does not exist.");
  }

  return prisma.$transaction(async (transaction) => {
    const order = await listProjectImageOrder(data.projectId, transaction);
    const nextSortOrder =
      order.length === 0
        ? 0
        : Math.max(...order.map((image) => image.sortOrder)) + 1;

    const image = await addProjectImageRecord(
      {
        projectId: data.projectId,
        mediaAssetId: data.mediaAssetId,
        altText: data.altText,
        caption: data.caption,
        isCover: data.isCover,
        sortOrder: nextSortOrder,
      },
      transaction,
    );

    await recordAuditEvent(
      {
        action: "PROJECT_UPDATED",
        entityType: "Project",
        entityId: data.projectId,
        actorId: actor.id,
        metadata: { slug: project.slug, image: "added" },
      },
      transaction,
    );

    return image;
  });
}

export async function updateProjectImage(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string }> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_UPDATE);
  const data = projectImageUpdateSchema.parse(input);
  const project = await findAdminProjectById(data.projectId);

  if (!project) {
    throw new ProjectNotFoundError();
  }

  const image = await findProjectImageForProject(data.projectId, data.imageId);

  if (!image) {
    throw new ProjectImageNotFoundError();
  }

  return prisma.$transaction(async (transaction) => {
    const updated = await updateProjectImageRecord(data, transaction);

    await recordAuditEvent(
      {
        action: "PROJECT_UPDATED",
        entityType: "Project",
        entityId: data.projectId,
        actorId: actor.id,
        metadata: { slug: project.slug, image: "updated" },
      },
      transaction,
    );

    return updated;
  });
}

export async function removeProjectImage(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string }> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_UPDATE);
  const data = projectImageRemoveSchema.parse(input);
  const project = await findAdminProjectById(data.projectId);

  if (!project) {
    throw new ProjectNotFoundError();
  }

  const image = await findProjectImageForProject(data.projectId, data.imageId);

  if (!image) {
    throw new ProjectImageNotFoundError();
  }

  return prisma.$transaction(async (transaction) => {
    await deleteProjectImageRecord(data.imageId, transaction);
    const order = await listProjectImageOrder(data.projectId, transaction);

    for (const [index, item] of order.entries()) {
      if (item.sortOrder !== index) {
        await updateProjectImageSortOrder(item.id, index, transaction);
      }
    }

    await recordAuditEvent(
      {
        action: "PROJECT_UPDATED",
        entityType: "Project",
        entityId: data.projectId,
        actorId: actor.id,
        metadata: { slug: project.slug, image: "removed" },
      },
      transaction,
    );

    return { id: data.imageId };
  });
}

export async function moveProjectImage(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string }> {
  requirePermission(actor, PERMISSIONS.PORTFOLIO_UPDATE);
  const data = projectImageMoveSchema.parse(input);
  const project = await findAdminProjectById(data.projectId);

  if (!project) {
    throw new ProjectNotFoundError();
  }

  return prisma.$transaction(async (transaction) => {
    const order = await listProjectImageOrder(data.projectId, transaction);
    const index = order.findIndex((image) => image.id === data.imageId);

    if (index === -1) {
      throw new ProjectImageNotFoundError();
    }

    const targetIndex = data.direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= order.length) {
      return { id: data.imageId };
    }

    const current = order[index];
    const target = order[targetIndex];

    if (!current || !target) {
      throw new ProjectImageNotFoundError();
    }

    await updateProjectImageSortOrder(current.id, target.sortOrder, transaction);
    await updateProjectImageSortOrder(target.id, current.sortOrder, transaction);

    // Persist dense ordering so later additions do not depend on gaps.
    const refreshed = await listProjectImageOrder(data.projectId, transaction);
    for (const [denseIndex, item] of refreshed.entries()) {
      if (item.sortOrder !== denseIndex) {
        await updateProjectImageSortOrder(item.id, denseIndex, transaction);
      }
    }

    await recordAuditEvent(
      {
        action: "PROJECT_UPDATED",
        entityType: "Project",
        entityId: data.projectId,
        actorId: actor.id,
        metadata: { slug: project.slug, image: "reordered" },
      },
      transaction,
    );

    return { id: data.imageId };
  });
}
