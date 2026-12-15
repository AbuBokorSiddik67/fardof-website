import { prisma } from "@/lib/db";

export interface DashboardContentCounts {
  draft: number;
  published: number;
  archived: number;
}

export interface DashboardInquiryCounts {
  total: number;
  new: number;
}

export async function countProjectsByStatus(): Promise<
  DashboardContentCounts & { featured: number }
> {
  const [draft, published, archived, featured] = await Promise.all([
    prisma.project.count({ where: { status: "DRAFT" } }),
    prisma.project.count({ where: { status: "PUBLISHED" } }),
    prisma.project.count({ where: { status: "ARCHIVED" } }),
    prisma.project.count({ where: { isFeatured: true } }),
  ]);

  return { draft, published, archived, featured };
}

export async function countServicesByStatus(): Promise<DashboardContentCounts> {
  const [draft, published, archived] = await Promise.all([
    prisma.service.count({ where: { status: "DRAFT" } }),
    prisma.service.count({ where: { status: "PUBLISHED" } }),
    prisma.service.count({ where: { status: "ARCHIVED" } }),
  ]);

  return { draft, published, archived };
}

export async function countInquiries(): Promise<DashboardInquiryCounts> {
  const [total, open] = await Promise.all([
    prisma.inquiry.count(),
    prisma.inquiry.count({
      where: { status: { in: ["NEW", "IN_PROGRESS"] } },
    }),
  ]);

  return { total, new: open };
}

export async function countMediaAssets(): Promise<number> {
  return prisma.mediaAsset.count();
}

export async function countAdminUsers(): Promise<number> {
  return prisma.user.count();
}

export async function findRecentInquiries(limit: number) {
  return prisma.inquiry.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      subject: true,
      status: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function findRecentAuditEvents(limit: number) {
  return prisma.auditLog.findMany({
    select: {
      id: true,
      action: true,
      entityType: true,
      entityId: true,
      createdAt: true,
      actor: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
