import type { InquiryStatus, Prisma } from "@generated/prisma/client";
import { prisma } from "@/lib/db";

export interface AdminInquiryListFilters {
  status?: InquiryStatus;
  query?: string;
  page: number;
  limit: number;
}

export interface AdminInquiryListItem {
  id: string;
  name: string;
  email: string;
  company: string | null;
  subject: string;
  status: InquiryStatus;
  createdAt: Date;
  statusUpdatedAt: Date | null;
}

export interface AdminInquiryDetail extends AdminInquiryListItem {
  message: string;
  service: { id: string; title: string; slug: string } | null;
  statusUpdatedBy: { id: string; name: string | null; email: string } | null;
  updatedAt: Date;
}

export interface AdminInquiryListResult {
  items: AdminInquiryListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const listSelect = {
  id: true,
  name: true,
  email: true,
  company: true,
  subject: true,
  status: true,
  createdAt: true,
  statusUpdatedAt: true,
} as const;

const detailSelect = {
  ...listSelect,
  message: true,
  updatedAt: true,
  service: { select: { id: true, title: true, slug: true } },
  statusUpdatedBy: { select: { id: true, name: true, email: true } },
} as const;

function buildWhere(filters: AdminInquiryListFilters): Prisma.InquiryWhereInput {
  return {
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.query
      ? {
          OR: [
            { name: { contains: filters.query, mode: "insensitive" } },
            { email: { contains: filters.query, mode: "insensitive" } },
            { subject: { contains: filters.query, mode: "insensitive" } },
            { company: { contains: filters.query, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}

export async function findAdminInquiries(
  filters: AdminInquiryListFilters,
): Promise<AdminInquiryListResult> {
  const where = buildWhere(filters);
  const [items, total] = await Promise.all([
    prisma.inquiry.findMany({
      where,
      select: listSelect,
      orderBy: [{ createdAt: "desc" }],
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    }),
    prisma.inquiry.count({ where }),
  ]);

  return {
    items,
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages: total === 0 ? 0 : Math.ceil(total / filters.limit),
  };
}

export async function findAdminInquiryById(
  id: string,
): Promise<AdminInquiryDetail | null> {
  return prisma.inquiry.findUnique({
    where: { id },
    select: detailSelect,
  });
}

export async function setInquiryStatusRecord(
  id: string,
  status: InquiryStatus,
  actorId: string,
  db: Prisma.TransactionClient = prisma,
): Promise<{ id: string; status: InquiryStatus; statusUpdatedAt: Date }> {
  const now = new Date();

  const inquiry = await db.inquiry.update({
    where: { id },
    data: {
      status,
      statusUpdatedAt: now,
      statusUpdatedById: actorId,
    },
    select: { id: true, status: true, statusUpdatedAt: true },
  });

  return {
    id: inquiry.id,
    status: inquiry.status,
    statusUpdatedAt: inquiry.statusUpdatedAt ?? now,
  };
}
