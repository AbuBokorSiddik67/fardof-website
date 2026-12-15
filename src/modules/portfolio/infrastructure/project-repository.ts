import { ContentStatus, type Prisma } from "@generated/prisma/client";
import type { ProjectGetPayload } from "@generated/prisma/models/Project";
import { prisma } from "@/lib/db";
import { isSafeExternalUrl } from "@/lib/validation/urls";
import type {
  PublicMediaSummary,
  PublicProjectCard,
  PublicProjectCategory,
  PublicProjectDetail,
  PublicProjectImage,
  PublicProjectListResult,
} from "@/modules/portfolio/domain/project";

const mediaSelect = {
  storageKey: true,
  mimeType: true,
  width: true,
  height: true,
} satisfies Prisma.MediaAssetSelect;

const imageSelect = {
  id: true,
  altText: true,
  caption: true,
  sortOrder: true,
  isCover: true,
  mediaAsset: { select: mediaSelect },
} satisfies Prisma.ProjectImageSelect;

const projectCardSelect = {
  id: true,
  slug: true,
  title: true,
  projectType: true,
  summary: true,
  isFeatured: true,
  publishedAt: true,
  categories: {
    select: { category: { select: { id: true, name: true, slug: true } } },
    orderBy: { category: { name: "asc" } },
  },
  technologies: {
    select: {
      technology: {
        select: { id: true, name: true, slug: true, icon: true },
      },
    },
    orderBy: { technology: { name: "asc" } },
  },
  images: {
    where: { isCover: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    take: 1,
    select: imageSelect,
  },
} satisfies Prisma.ProjectSelect;

const projectDetailSelect = {
  ...projectCardSelect,
  overview: true,
  challenge: true,
  solution: true,
  features: true,
  outcome: true,
  clientName: true,
  clientDisclosureApproved: true,
  clientLogo: { select: mediaSelect },
  liveDemoUrl: true,
  repositoryUrl: true,
  seoTitle: true,
  seoDescription: true,
  images: {
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: imageSelect,
  },
} satisfies Prisma.ProjectSelect;

type ProjectCardRow = ProjectGetPayload<{ select: typeof projectCardSelect }>;
type ProjectDetailRow = ProjectGetPayload<{ select: typeof projectDetailSelect }>;
type ProjectImageRow = ProjectCardRow["images"][number];

function toPublicMedia(media: {
  storageKey: string;
  mimeType: string;
  width: number | null;
  height: number | null;
}): PublicMediaSummary {
  return {
    storageKey: media.storageKey,
    mimeType: media.mimeType,
    width: media.width,
    height: media.height,
  };
}

function toPublicImage(image: ProjectImageRow): PublicProjectImage {
  return {
    id: image.id,
    altText: image.altText,
    caption: image.caption,
    sortOrder: image.sortOrder,
    isCover: image.isCover,
    media: toPublicMedia(image.mediaAsset),
  };
}

function requirePublishedAt(row: { publishedAt: Date | null }): Date {
  if (!row.publishedAt) {
    throw new Error("Published project row is missing publishedAt");
  }

  return row.publishedAt;
}

function toPublicProjectCard(row: ProjectCardRow): PublicProjectCard {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    projectType: row.projectType,
    summary: row.summary,
    isFeatured: row.isFeatured,
    publishedAt: requirePublishedAt(row),
    categories: row.categories.map((assignment) => assignment.category),
    technologies: row.technologies.map((assignment) => assignment.technology),
    coverImage: row.images[0] ? toPublicImage(row.images[0]) : null,
  };
}

function toPublicProjectDetail(row: ProjectDetailRow): PublicProjectDetail {
  const images = row.images.map(toPublicImage);
  const coverImage = images.find((image) => image.isCover) ?? null;
  const disclosureApproved = row.clientDisclosureApproved;

  return {
    ...toPublicProjectCard({
      ...row,
      images: row.images.filter((image) => image.isCover).slice(0, 1),
    }),
    overview: row.overview,
    challenge: row.challenge,
    solution: row.solution,
    features: row.features,
    outcome: row.outcome,
    clientName: disclosureApproved ? row.clientName : null,
    clientLogo: disclosureApproved && row.clientLogo
      ? toPublicMedia(row.clientLogo)
      : null,
    liveDemoUrl:
      row.liveDemoUrl && isSafeExternalUrl(row.liveDemoUrl)
        ? row.liveDemoUrl
        : null,
    repositoryUrl:
      row.repositoryUrl && isSafeExternalUrl(row.repositoryUrl)
        ? row.repositoryUrl
        : null,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    images,
    coverImage,
  };
}

function publicProjectWhere(now: Date): Prisma.ProjectWhereInput {
  return {
    status: ContentStatus.PUBLISHED,
    publishedAt: { not: null, lte: now },
  };
}

export interface PublicProjectFilters {
  category?: string;
  page: number;
  limit: number;
  featured?: boolean;
  now?: Date;
}

export async function findPublicProjects(
  filters: PublicProjectFilters,
): Promise<PublicProjectListResult> {
  const now = filters.now ?? new Date();
  const where: Prisma.ProjectWhereInput = {
    ...publicProjectWhere(now),
    ...(filters.featured === undefined
      ? {}
      : { isFeatured: filters.featured }),
    ...(filters.category
      ? {
          categories: {
            some: { category: { slug: filters.category } },
          },
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.project.findMany({
      where,
      select: projectCardSelect,
      orderBy: [
        { isFeatured: "desc" },
        { sortOrder: "asc" },
        { publishedAt: "desc" },
      ],
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    }),
    prisma.project.count({ where }),
  ]);

  return {
    items: rows.map(toPublicProjectCard),
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages: total === 0 ? 0 : Math.ceil(total / filters.limit),
  };
}

export async function findFeaturedPublicProjects(
  limit: number,
  now: Date = new Date(),
): Promise<PublicProjectCard[]> {
  const rows = await prisma.project.findMany({
    where: { ...publicProjectWhere(now), isFeatured: true },
    select: projectCardSelect,
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    take: limit,
  });

  return rows.map(toPublicProjectCard);
}

export async function findPublicProjectBySlug(
  slug: string,
  now: Date = new Date(),
): Promise<PublicProjectDetail | null> {
  const row = await prisma.project.findFirst({
    where: { ...publicProjectWhere(now), slug },
    select: projectDetailSelect,
  });

  return row ? toPublicProjectDetail(row) : null;
}

export async function findPublicProjectCategories(
  now: Date = new Date(),
): Promise<PublicProjectCategory[]> {
  const rows = await prisma.projectCategory.findMany({
    where: {
      projects: {
        some: { project: publicProjectWhere(now) },
      },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      _count: {
        select: {
          projects: { where: { project: publicProjectWhere(now) } },
        },
      },
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    projectCount: row._count.projects,
  }));
}

export interface PublicProjectSitemapEntry {
  slug: string;
  updatedAt: Date;
}

export async function findPublicProjectSitemapEntries(
  now: Date = new Date(),
): Promise<PublicProjectSitemapEntry[]> {
  return prisma.project.findMany({
    where: publicProjectWhere(now),
    select: { slug: true, updatedAt: true },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
  });
}
