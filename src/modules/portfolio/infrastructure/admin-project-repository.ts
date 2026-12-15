import type {
  ContentStatus,
  Prisma,
  ProjectType,
} from "@generated/prisma/client";
import { prisma } from "@/lib/db";
import type {
  AdminCategoryRecord,
  AdminProjectImageRecord,
  AdminProjectListItem,
  AdminProjectListResult,
  AdminProjectRecord,
  AdminTechnologyRecord,
} from "@/modules/portfolio/domain/admin-project";
import type {
  CategoryWriteInput,
  TechnologyWriteInput,
} from "@/modules/portfolio/validation/admin-project";

export interface AdminProjectListFilters {
  status?: ContentStatus;
  projectType?: ProjectType;
  query?: string;
  page: number;
  limit: number;
}

const mediaSelect = {
  id: true,
  storageKey: true,
  originalFilename: true,
  mimeType: true,
  width: true,
  height: true,
} satisfies Prisma.MediaAssetSelect;

export const adminImageSelect = {
  id: true,
  mediaAssetId: true,
  altText: true,
  caption: true,
  sortOrder: true,
  isCover: true,
  mediaAsset: { select: mediaSelect },
} satisfies Prisma.ProjectImageSelect;

const listSelect = {
  id: true,
  title: true,
  slug: true,
  projectType: true,
  status: true,
  isFeatured: true,
  publishedAt: true,
  updatedAt: true,
  categories: {
    select: { category: { select: { id: true, name: true, slug: true } } },
    orderBy: { category: { name: "asc" } },
  },
  images: {
    where: { isCover: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    take: 1,
    select: adminImageSelect,
  },
} satisfies Prisma.ProjectSelect;

const recordSelect = {
  ...listSelect,
  summary: true,
  overview: true,
  challenge: true,
  solution: true,
  features: true,
  outcome: true,
  clientName: true,
  clientDisclosureApproved: true,
  liveDemoUrl: true,
  repositoryUrl: true,
  sortOrder: true,
  seoTitle: true,
  seoDescription: true,
  archivedAt: true,
  createdAt: true,
  technologies: {
    select: { technology: { select: { id: true, name: true, slug: true } } },
    orderBy: { technology: { name: "asc" } },
  },
  images: {
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: adminImageSelect,
  },
} satisfies Prisma.ProjectSelect;

type ProjectListRow = Prisma.ProjectGetPayload<{ select: typeof listSelect }>;
type ProjectRecordRow = Prisma.ProjectGetPayload<{ select: typeof recordSelect }>;

function toImage(
  image: ProjectListRow["images"][number] | ProjectRecordRow["images"][number],
): AdminProjectImageRecord {
  return {
    id: image.id,
    mediaAssetId: image.mediaAssetId,
    altText: image.altText,
    caption: image.caption,
    sortOrder: image.sortOrder,
    isCover: image.isCover,
    media: {
      id: image.mediaAsset.id,
      storageKey: image.mediaAsset.storageKey,
      originalFilename: image.mediaAsset.originalFilename,
      mimeType: image.mediaAsset.mimeType,
      width: image.mediaAsset.width,
      height: image.mediaAsset.height,
    },
  };
}

function toListItem(row: ProjectListRow): AdminProjectListItem {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    projectType: row.projectType,
    status: row.status,
    isFeatured: row.isFeatured,
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
    categories: row.categories.map((assignment) => assignment.category),
    coverImage: row.images[0] ? toImage(row.images[0]) : null,
  };
}

function toRecord(row: ProjectRecordRow): AdminProjectRecord {
  return {
    ...toListItem({
      ...row,
      categories: row.categories,
      images: row.images.filter((image) => image.isCover).slice(0, 1),
    }),
    summary: row.summary,
    overview: row.overview,
    challenge: row.challenge,
    solution: row.solution,
    features: row.features,
    outcome: row.outcome,
    clientName: row.clientName,
    clientDisclosureApproved: row.clientDisclosureApproved,
    liveDemoUrl: row.liveDemoUrl,
    repositoryUrl: row.repositoryUrl,
    sortOrder: row.sortOrder,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    archivedAt: row.archivedAt,
    createdAt: row.createdAt,
    technologies: row.technologies.map((assignment) => assignment.technology),
    images: row.images.map(toImage),
  };
}

function buildWhere(filters: AdminProjectListFilters): Prisma.ProjectWhereInput {
  return {
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.projectType ? { projectType: filters.projectType } : {}),
    ...(filters.query
      ? {
          OR: [
            { title: { contains: filters.query, mode: "insensitive" } },
            { slug: { contains: filters.query, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}

export async function findAdminProjects(
  filters: AdminProjectListFilters,
): Promise<AdminProjectListResult> {
  const where = buildWhere(filters);
  const [rows, total] = await Promise.all([
    prisma.project.findMany({
      where,
      select: listSelect,
      orderBy: [{ updatedAt: "desc" }],
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    }),
    prisma.project.count({ where }),
  ]);

  return {
    items: rows.map(toListItem),
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages: total === 0 ? 0 : Math.ceil(total / filters.limit),
  };
}

export async function findAdminProjectById(
  id: string,
): Promise<AdminProjectRecord | null> {
  const row = await prisma.project.findUnique({
    where: { id },
    select: recordSelect,
  });

  return row ? toRecord(row) : null;
}

export async function findProjectIdBySlug(
  slug: string,
): Promise<{ id: string } | null> {
  return prisma.project.findUnique({
    where: { slug },
    select: { id: true },
  });
}

export interface ProjectWriteData {
  title: string;
  slug: string;
  projectType: ProjectType;
  summary: string;
  overview: string;
  challenge?: string;
  solution?: string;
  features: string[];
  outcome?: string;
  clientName?: string;
  clientDisclosureApproved: boolean;
  liveDemoUrl?: string;
  repositoryUrl?: string;
  isFeatured: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

/**
 * Maps the validated application input onto the exact Project columns. The
 * input also carries relation ids (categoryIds/technologyIds) which must never
 * be spread into a Prisma write.
 */
function projectScalarData(data: ProjectWriteData) {
  return {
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
    isFeatured: data.isFeatured,
    seoTitle: data.seoTitle,
    seoDescription: data.seoDescription,
  };
}

export async function createProjectRecord(
  data: ProjectWriteData,
  categoryIds: string[],
  technologyIds: string[],
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; slug: string }> {
  return db.project.create({
    data: {
      ...projectScalarData(data),
      status: "DRAFT",
      categories: {
        create: categoryIds.map((categoryId) => ({ categoryId })),
      },
      technologies: {
        create: technologyIds.map((technologyId) => ({ technologyId })),
      },
    },
    select: { id: true, slug: true },
  });
}

export async function updateProjectRecord(
  id: string,
  data: ProjectWriteData,
  categoryIds: string[],
  technologyIds: string[],
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; slug: string }> {
  return db.project.update({
    where: { id },
    data: {
      ...projectScalarData(data),
      categories: {
        deleteMany: {},
        create: categoryIds.map((categoryId) => ({ categoryId })),
      },
      technologies: {
        deleteMany: {},
        create: technologyIds.map((technologyId) => ({ technologyId })),
      },
    },
    select: { id: true, slug: true },
  });
}

export async function setProjectStatusRecord(
  id: string,
  status: ContentStatus,
  data: { publishedAt?: Date | null; archivedAt?: Date | null },
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; slug: string; status: ContentStatus; isFeatured: boolean }> {
  return db.project.update({
    where: { id },
    data: { status, ...data },
    select: { id: true, slug: true, status: true, isFeatured: true },
  });
}

export async function setProjectFeaturedRecord(
  id: string,
  isFeatured: boolean,
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; slug: string; isFeatured: boolean }> {
  return db.project.update({
    where: { id },
    data: { isFeatured },
    select: { id: true, slug: true, isFeatured: true },
  });
}

export async function findProjectImageForProject(
  projectId: string,
  imageId: string,
): Promise<{ id: string; isCover: boolean; sortOrder: number } | null> {
  return prisma.projectImage.findFirst({
    where: { id: imageId, projectId },
    select: { id: true, isCover: true, sortOrder: true },
  });
}

export async function listProjectImageOrder(
  projectId: string,
  db: Prisma.TransactionClient = prisma,
): Promise<Array<{ id: string; sortOrder: number }>> {
  return db.projectImage.findMany({
    where: { projectId },
    select: { id: true, sortOrder: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function addProjectImageRecord(
  data: {
    projectId: string;
    mediaAssetId: string;
    altText: string;
    caption?: string;
    isCover: boolean;
    sortOrder: number;
  },
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string }> {
  if (data.isCover) {
    await db.projectImage.updateMany({
      where: { projectId: data.projectId },
      data: { isCover: false },
    });
  }

  return db.projectImage.create({
    data: {
      projectId: data.projectId,
      mediaAssetId: data.mediaAssetId,
      altText: data.altText,
      caption: data.caption,
      isCover: data.isCover,
      sortOrder: data.sortOrder,
    },
    select: { id: true },
  });
}

export async function updateProjectImageRecord(
  data: {
    projectId: string;
    imageId: string;
    altText: string;
    caption?: string;
    isCover: boolean;
  },
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string }> {
  if (data.isCover) {
    await db.projectImage.updateMany({
      where: { projectId: data.projectId, NOT: { id: data.imageId } },
      data: { isCover: false },
    });
  }

  return db.projectImage.update({
    where: { id: data.imageId },
    data: {
      altText: data.altText,
      caption: data.caption,
      isCover: data.isCover,
    },
    select: { id: true },
  });
}

export async function deleteProjectImageRecord(
  imageId: string,
  db: Prisma.TransactionClient = prisma,
): Promise<void> {
  await db.projectImage.delete({ where: { id: imageId } });
}

export async function updateProjectImageSortOrder(
  imageId: string,
  sortOrder: number,
  db: Prisma.TransactionClient = prisma,
): Promise<void> {
  await db.projectImage.update({
    where: { id: imageId },
    data: { sortOrder },
  });
}

export async function findAdminProjectImages(
  projectId: string,
): Promise<AdminProjectImageRecord[]> {
  const rows = await prisma.projectImage.findMany({
    where: { projectId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: adminImageSelect,
  });

  return rows.map(toImage);
}

export async function findAdminCategoryOptions(): Promise<
  Array<{ id: string; name: string; slug: string }>
> {
  return prisma.projectCategory.findMany({
    select: { id: true, name: true, slug: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function findAdminTechnologyOptions(): Promise<
  Array<{ id: string; name: string; slug: string }>
> {
  return prisma.technology.findMany({
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });
}

export async function findAdminCategories(): Promise<AdminCategoryRecord[]> {
  const rows = await prisma.projectCategory.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      sortOrder: true,
      _count: { select: { projects: true } },
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    sortOrder: row.sortOrder,
    projectCount: row._count.projects,
  }));
}

export async function findAdminTechnologies(): Promise<AdminTechnologyRecord[]> {
  const rows = await prisma.technology.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      websiteUrl: true,
      icon: true,
      _count: { select: { projects: true } },
    },
    orderBy: { name: "asc" },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    websiteUrl: row.websiteUrl,
    icon: row.icon,
    projectCount: row._count.projects,
  }));
}

export async function findCategoryIdBySlug(
  slug: string,
): Promise<{ id: string } | null> {
  return prisma.projectCategory.findUnique({
    where: { slug },
    select: { id: true },
  });
}

export async function findTechnologyIdBySlug(
  slug: string,
): Promise<{ id: string } | null> {
  return prisma.technology.findUnique({
    where: { slug },
    select: { id: true },
  });
}

export async function createCategoryRecord(
  data: CategoryWriteInput,
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; slug: string }> {
  return db.projectCategory.create({
    data,
    select: { id: true, slug: true },
  });
}

export async function updateCategoryRecord(
  id: string,
  data: CategoryWriteInput,
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; slug: string }> {
  return db.projectCategory.update({
    where: { id },
    data,
    select: { id: true, slug: true },
  });
}

export async function createTechnologyRecord(
  data: TechnologyWriteInput,
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; slug: string }> {
  return db.technology.create({
    data,
    select: { id: true, slug: true },
  });
}

export async function updateTechnologyRecord(
  id: string,
  data: TechnologyWriteInput,
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; slug: string }> {
  return db.technology.update({
    where: { id },
    data,
    select: { id: true, slug: true },
  });
}

export async function countCategoriesByIds(ids: string[]): Promise<number> {
  return prisma.projectCategory.count({ where: { id: { in: ids } } });
}

export async function countTechnologiesByIds(ids: string[]): Promise<number> {
  return prisma.technology.count({ where: { id: { in: ids } } });
}
