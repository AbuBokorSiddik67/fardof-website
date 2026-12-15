import type { AccessActor } from "@/modules/auth/domain/authorization";
import { hasPermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import {
  countAdminUsers,
  countInquiries,
  countMediaAssets,
  countProjectsByStatus,
  countServicesByStatus,
  findRecentAuditEvents,
  findRecentInquiries,
  type DashboardContentCounts,
} from "@/modules/admin/infrastructure/dashboard-repository";

export interface DashboardOverview {
  projects: (DashboardContentCounts & { featured: number }) | null;
  services: DashboardContentCounts | null;
  inquiries: { total: number; new: number } | null;
  mediaCount: number | null;
  userCount: number | null;
  recentInquiries: Awaited<ReturnType<typeof findRecentInquiries>> | null;
  recentAudit: Awaited<ReturnType<typeof findRecentAuditEvents>> | null;
}

/**
 * Loads only the dashboard data the current actor is allowed to read. Missing
 * permissions produce `null` sections instead of leaking counts.
 */
export async function getDashboardOverview(
  actor: AccessActor,
): Promise<DashboardOverview> {
  const canReadPortfolio = hasPermission(actor, PERMISSIONS.PORTFOLIO_READ);
  const canReadServices = hasPermission(actor, PERMISSIONS.SERVICE_READ);
  const canReadInquiries = hasPermission(actor, PERMISSIONS.INQUIRY_READ);
  const canReadMedia = hasPermission(actor, PERMISSIONS.MEDIA_READ);
  const canReadUsers = hasPermission(actor, PERMISSIONS.USER_READ);
  const canReadAudit = hasPermission(actor, PERMISSIONS.AUDIT_READ);

  const [
    projects,
    services,
    inquiries,
    mediaCount,
    userCount,
    recentInquiries,
    recentAudit,
  ] = await Promise.all([
    canReadPortfolio ? countProjectsByStatus() : Promise.resolve(null),
    canReadServices ? countServicesByStatus() : Promise.resolve(null),
    canReadInquiries ? countInquiries() : Promise.resolve(null),
    canReadMedia ? countMediaAssets() : Promise.resolve(null),
    canReadUsers ? countAdminUsers() : Promise.resolve(null),
    canReadInquiries ? findRecentInquiries(5) : Promise.resolve(null),
    canReadAudit ? findRecentAuditEvents(5) : Promise.resolve(null),
  ]);

  return {
    projects,
    services,
    inquiries,
    mediaCount,
    userCount,
    recentInquiries,
    recentAudit,
  };
}
