import type { ContentStatus, ProjectType } from "@generated/prisma/client";

export interface AdminProjectImageRecord {
  id: string;
  mediaAssetId: string;
  altText: string;
  caption: string | null;
  sortOrder: number;
  isCover: boolean;
  media: {
    id: string;
    storageKey: string;
    originalFilename: string;
    mimeType: string;
    width: number | null;
    height: number | null;
  };
}

export interface AdminProjectTaxonomy {
  id: string;
  name: string;
  slug: string;
}

export interface AdminProjectListItem {
  id: string;
  title: string;
  slug: string;
  projectType: ProjectType;
  status: ContentStatus;
  isFeatured: boolean;
  publishedAt: Date | null;
  updatedAt: Date;
  categories: AdminProjectTaxonomy[];
  coverImage: AdminProjectImageRecord | null;
}

export interface AdminProjectRecord {
  id: string;
  title: string;
  slug: string;
  projectType: ProjectType;
  summary: string;
  overview: string;
  challenge: string | null;
  solution: string | null;
  features: string[];
  outcome: string | null;
  clientName: string | null;
  clientDisclosureApproved: boolean;
  liveDemoUrl: string | null;
  repositoryUrl: string | null;
  status: ContentStatus;
  isFeatured: boolean;
  publishedAt: Date | null;
  sortOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  archivedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  categories: AdminProjectTaxonomy[];
  technologies: AdminProjectTaxonomy[];
  images: AdminProjectImageRecord[];
}

export interface AdminProjectListResult {
  items: AdminProjectListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminCategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  projectCount: number;
}

export interface AdminTechnologyRecord {
  id: string;
  name: string;
  slug: string;
  websiteUrl: string | null;
  icon: string | null;
  projectCount: number;
}

export interface PublishReadinessInput {
  title: string;
  slug: string;
  projectType: string;
  summary: string;
  overview: string;
  categoryCount: number;
  images: Array<{ isCover: boolean; altText: string }>;
}

/**
 * Publishing requires a complete minimum content set. Cover image and
 * descriptive alt text are mandatory so a published card never renders an
 * unexplained placeholder that could misrepresent the project.
 */
export function projectPublishBlockers(
  input: PublishReadinessInput,
): string[] {
  const blockers: string[] = [];

  if (input.title.trim().length < 3) blockers.push("Add a project title.");
  if (input.slug.trim().length === 0) blockers.push("Add a project slug.");
  if (!["CLIENT", "INTERNAL", "PERSONAL", "CONCEPT"].includes(input.projectType)) {
    blockers.push("Choose a valid project type.");
  }
  if (input.summary.trim().length < 10) {
    blockers.push("Add a short project summary.");
  }
  if (input.overview.trim().length < 20) {
    blockers.push("Add a project overview.");
  }
  if (input.categoryCount < 1) {
    blockers.push("Assign at least one project category.");
  }

  const coverImages = input.images.filter((image) => image.isCover);

  if (coverImages.length === 0) {
    blockers.push("Choose a cover image.");
  } else if (coverImages.length > 1) {
    blockers.push("Only one image can be the cover.");
  } else if (coverImages[0]?.altText.trim().length === 0) {
    blockers.push("Add descriptive alt text for the cover image.");
  }

  return blockers;
}
