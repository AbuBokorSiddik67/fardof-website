import { ContentStatus } from "@generated/prisma/client";
import { prisma } from "@/lib/db";
import type {
  PublicServiceDetail,
  PublicServiceSummary,
} from "@/modules/services/domain/service";

const serviceSummarySelect = {
  id: true,
  title: true,
  slug: true,
  summary: true,
  icon: true,
} as const;

export async function findPublicServices(): Promise<PublicServiceSummary[]> {
  return prisma.service.findMany({
    where: { status: ContentStatus.PUBLISHED },
    select: serviceSummarySelect,
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });
}

export async function findPublicServiceBySlug(
  slug: string,
): Promise<PublicServiceDetail | null> {
  return prisma.service.findFirst({
    where: { status: ContentStatus.PUBLISHED, slug },
    select: {
      ...serviceSummarySelect,
      description: true,
      seoTitle: true,
      seoDescription: true,
    },
  });
}

export async function findPublishedServiceById(
  id: string,
): Promise<{ id: string } | null> {
  return prisma.service.findFirst({
    where: { id, status: ContentStatus.PUBLISHED },
    select: { id: true },
  });
}

export interface PublicSitemapEntry {
  slug: string;
  updatedAt: Date;
}

export async function findPublicServiceSitemapEntries(): Promise<
  PublicSitemapEntry[]
> {
  return prisma.service.findMany({
    where: { status: ContentStatus.PUBLISHED },
    select: { slug: true, updatedAt: true },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });
}
