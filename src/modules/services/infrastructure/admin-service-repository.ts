import type { ContentStatus, Prisma } from "@generated/prisma/client";
import { prisma } from "@/lib/db";

export interface AdminServiceListFilters {
  status?: ContentStatus;
  query?: string;
  page: number;
  limit: number;
}

export interface AdminServiceListItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  status: ContentStatus;
  sortOrder: number;
  updatedAt: Date;
}

export interface AdminServiceRecord extends AdminServiceListItem {
  description: string;
  icon: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  archivedAt: Date | null;
  createdAt: Date;
}

export interface AdminServiceListResult {
  items: AdminServiceListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const listSelect = {
  id: true,
  title: true,
  slug: true,
  summary: true,
  status: true,
  sortOrder: true,
  updatedAt: true,
} as const;

const recordSelect = {
  ...listSelect,
  description: true,
  icon: true,
  seoTitle: true,
  seoDescription: true,
  archivedAt: true,
  createdAt: true,
} as const;

function buildWhere(filters: AdminServiceListFilters): Prisma.ServiceWhereInput {
  return {
    ...(filters.status ? { status: filters.status } : {}),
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

export async function findAdminServices(
  filters: AdminServiceListFilters,
): Promise<AdminServiceListResult> {
  const where = buildWhere(filters);

  const [items, total] = await Promise.all([
    prisma.service.findMany({
      where,
      select: listSelect,
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    }),
    prisma.service.count({ where }),
  ]);

  return {
    items,
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages: total === 0 ? 0 : Math.ceil(total / filters.limit),
  };
}

export async function findAdminServiceById(
  id: string,
): Promise<AdminServiceRecord | null> {
  return prisma.service.findUnique({
    where: { id },
    select: recordSelect,
  });
}

export async function findServiceIdBySlug(
  slug: string,
): Promise<{ id: string } | null> {
  return prisma.service.findUnique({
    where: { slug },
    select: { id: true },
  });
}

export interface ServiceWriteData {
  title: string;
  slug: string;
  summary: string;
  description: string;
  icon?: string;
  sortOrder: number;
  seoTitle?: string;
  seoDescription?: string;
}

export async function createServiceRecord(
  data: ServiceWriteData,
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; slug: string }> {
  return db.service.create({
    data: {
      ...data,
      status: "DRAFT",
    },
    select: { id: true, slug: true },
  });
}

export async function updateServiceRecord(
  id: string,
  data: ServiceWriteData,
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; slug: string }> {
  return db.service.update({
    where: { id },
    data,
    select: { id: true, slug: true },
  });
}

export async function setServiceStatusRecord(
  id: string,
  status: ContentStatus,
  archivedAt: Date | null,
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; slug: string; status: ContentStatus }> {
  return db.service.update({
    where: { id },
    data: { status, archivedAt },
    select: { id: true, slug: true, status: true },
  });
}
