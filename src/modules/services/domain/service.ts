import { isPublishedStatus } from "@/modules/shared/domain/content-status";

export interface PublicServiceSummary {
  id: string;
  title: string;
  slug: string;
  summary: string;
  icon: string | null;
}

export interface PublicServiceDetail extends PublicServiceSummary {
  description: string;
  seoTitle: string | null;
  seoDescription: string | null;
}

export function isPublicService(status: string): boolean {
  return isPublishedStatus(status);
}
