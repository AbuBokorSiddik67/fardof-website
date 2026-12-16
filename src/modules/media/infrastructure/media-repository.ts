import { ContentStatus, type Prisma } from "@generated/prisma/client";
import { prisma } from "@/lib/db";
import type {
  AdminMediaAssetListItem,
  AdminMediaListResult,
  MediaAssetSummary,
} from "@/modules/media/domain/media";

const mediaSummarySelect = {
  id: true,
  storageKey: true,
  originalFilename: true,
  mimeType: true,
  byteSize: true,
  width: true,
  height: true,
  altText: true,
} as const;

export async function findMediaAssetById(
  id: string,
): Promise<MediaAssetSummary | null> {
  return prisma.mediaAsset.findUnique({
    where: { id },
    select: mediaSummarySelect,
  });
}

export interface MediaAssetDeliveryRecord extends MediaAssetSummary {
  isPublic: boolean;
}

function publicProjectWhere(now: Date): Prisma.ProjectWhereInput {
  return {
    status: ContentStatus.PUBLISHED,
    publishedAt: { not: null, lte: now },
  };
}

/**
 * Resolves a stored media asset for delivery and determines whether anonymous
 * visitors may access it. An asset is public only while it is referenced by a
 * currently published project image, or by the approved client logo of a
 * published project. Unused, draft, archived, future-dated, and undisclosed
 * assets remain admin-only.
 */
export async function findMediaAssetByStorageKey(
  storageKey: string,
  now: Date = new Date(),
): Promise<MediaAssetDeliveryRecord | null> {
  const row = await prisma.mediaAsset.findUnique({
    where: { storageKey },
    select: {
      ...mediaSummarySelect,
      _count: {
        select: {
          projectImages: {
            where: { project: publicProjectWhere(now) },
          },
          projectLogos: {
            where: {
              ...publicProjectWhere(now),
              clientDisclosureApproved: true,
            },
          },
        },
      },
    },
  });

  if (!row) {
    return null;
  }

  const { _count, ...media } = row;

  return {
    ...media,
    isPublic: _count.projectImages + _count.projectLogos > 0,
  };
}

export interface MediaOption {
  id: string;
  storageKey: string;
  originalFilename: string;
  altText: string | null;
}

export async function findMediaOptions(limit = 200): Promise<MediaOption[]> {
  return prisma.mediaAsset.findMany({
    select: {
      id: true,
      storageKey: true,
      originalFilename: true,
      altText: true,
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export interface AdminMediaListFilters {
  query?: string;
  page: number;
  limit: number;
}

export async function findAdminMediaAssets(
  filters: AdminMediaListFilters,
): Promise<AdminMediaListResult> {
  const where: Prisma.MediaAssetWhereInput = filters.query
    ? {
        OR: [
          {
            originalFilename: {
              contains: filters.query,
              mode: "insensitive",
            },
          },
          { altText: { contains: filters.query, mode: "insensitive" } },
          { storageKey: { contains: filters.query, mode: "insensitive" } },
        ],
      }
    : {};

  const [rows, total] = await Promise.all([
    prisma.mediaAsset.findMany({
      where,
      select: {
        ...mediaSummarySelect,
        createdAt: true,
        _count: {
          select: { projectImages: true, projectLogos: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    }),
    prisma.mediaAsset.count({ where }),
  ]);

  const items: AdminMediaAssetListItem[] = rows.map((row) => ({
    id: row.id,
    storageKey: row.storageKey,
    originalFilename: row.originalFilename,
    mimeType: row.mimeType,
    byteSize: row.byteSize,
    width: row.width,
    height: row.height,
    altText: row.altText,
    createdAt: row.createdAt,
    usageCount: row._count.projectImages + row._count.projectLogos,
  }));

  return {
    items,
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages: total === 0 ? 0 : Math.ceil(total / filters.limit),
  };
}

export async function createMediaAssetRecord(
  data: {
    storageKey: string;
    originalFilename: string;
    mimeType: string;
    byteSize: number;
    width?: number;
    height?: number;
    altText?: string;
    uploaderId: string;
  },
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; storageKey: string }> {
  return db.mediaAsset.create({
    data,
    select: { id: true, storageKey: true },
  });
}

export async function updateMediaAltTextRecord(
  id: string,
  altText: string | null,
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; altText: string | null }> {
  return db.mediaAsset.update({
    where: { id },
    data: { altText },
    select: { id: true, altText: true },
  });
}

export async function countMediaAssetUsage(id: string): Promise<number> {
  const media = await prisma.mediaAsset.findUnique({
    where: { id },
    select: {
      _count: { select: { projectImages: true, projectLogos: true } },
    },
  });

  return media
    ? media._count.projectImages + media._count.projectLogos
    : 0;
}

export async function deleteMediaAssetRecord(
  id: string,
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; storageKey: string }> {
  return db.mediaAsset.delete({
    where: { id },
    select: { id: true, storageKey: true },
  });
}
