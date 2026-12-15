import { isPublishedStatus } from "@/modules/shared/domain/content-status";

export interface ProjectVisibilityFields {
  status: string;
  publishedAt: Date | null;
}

/**
 * Public portfolio visibility requires both the PUBLISHED status and a
 * publication date that is not in the future. Draft and archived projects
 * never satisfy this rule.
 */
export function isPublicProject(
  project: ProjectVisibilityFields,
  now: Date = new Date(),
): boolean {
  return (
    isPublishedStatus(project.status) &&
    project.publishedAt !== null &&
    project.publishedAt <= now
  );
}

export interface PublicProjectCategorySummary {
  id: string;
  name: string;
  slug: string;
}

export interface PublicTechnologySummary {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

export interface PublicMediaSummary {
  storageKey: string;
  mimeType: string;
  width: number | null;
  height: number | null;
}

export interface PublicProjectImage {
  id: string;
  altText: string;
  caption: string | null;
  sortOrder: number;
  isCover: boolean;
  media: PublicMediaSummary;
}

export interface PublicProjectCard {
  id: string;
  slug: string;
  title: string;
  projectType: string;
  summary: string;
  isFeatured: boolean;
  publishedAt: Date;
  categories: PublicProjectCategorySummary[];
  technologies: PublicTechnologySummary[];
  coverImage: PublicProjectImage | null;
}

export interface PublicProjectDetail extends PublicProjectCard {
  overview: string;
  challenge: string | null;
  solution: string | null;
  features: string[];
  outcome: string | null;
  clientName: string | null;
  clientLogo: PublicMediaSummary | null;
  liveDemoUrl: string | null;
  repositoryUrl: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  images: PublicProjectImage[];
}

export interface PublicProjectListResult {
  items: PublicProjectCard[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PublicProjectCategory extends PublicProjectCategorySummary {
  description: string | null;
  projectCount: number;
}
