import type {
  PublicProjectCard,
  PublicProjectCategory,
  PublicProjectDetail,
  PublicProjectListResult,
} from "@/modules/portfolio/domain/project";
import {
  findFeaturedPublicProjects,
  findPublicProjectBySlug,
  findPublicProjectCategories,
  findPublicProjectSitemapEntries,
  findPublicProjects,
  type PublicProjectSitemapEntry,
} from "@/modules/portfolio/infrastructure/project-repository";
import {
  publicProjectListQuerySchema,
  type PublicProjectListQuery,
} from "@/modules/portfolio/validation/public-project-query";

export const HOMEPAGE_FEATURED_PROJECT_LIMIT = 6;

export function parsePublicProjectListQuery(
  input: unknown,
): PublicProjectListQuery {
  return publicProjectListQuerySchema.parse(input);
}

export async function listPublicProjects(
  input: unknown = {},
): Promise<PublicProjectListResult> {
  const query = parsePublicProjectListQuery(input);

  return findPublicProjects({
    category: query.category,
    page: query.page,
    limit: query.limit,
    featured: query.featured,
  });
}

export async function listFeaturedPublicProjects(
  limit: number = HOMEPAGE_FEATURED_PROJECT_LIMIT,
): Promise<PublicProjectCard[]> {
  const boundedLimit = Math.min(Math.max(Math.trunc(limit), 1), 6);

  return findFeaturedPublicProjects(boundedLimit);
}

export async function getPublicProjectBySlug(
  slug: string,
): Promise<PublicProjectDetail | null> {
  return findPublicProjectBySlug(slug);
}

export async function listPublicProjectCategories(): Promise<
  PublicProjectCategory[]
> {
  return findPublicProjectCategories();
}

export async function listPublicProjectSitemapEntries(): Promise<
  PublicProjectSitemapEntry[]
> {
  return findPublicProjectSitemapEntries();
}
