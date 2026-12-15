import type {
  PublicServiceDetail,
  PublicServiceSummary,
} from "@/modules/services/domain/service";
import {
  findPublicServiceBySlug,
  findPublicServiceSitemapEntries,
  findPublicServices,
  type PublicSitemapEntry,
} from "@/modules/services/infrastructure/service-repository";

export async function listPublicServices(): Promise<PublicServiceSummary[]> {
  return findPublicServices();
}

export async function getPublicServiceBySlug(
  slug: string,
): Promise<PublicServiceDetail | null> {
  return findPublicServiceBySlug(slug);
}

export async function listPublicServiceSitemapEntries(): Promise<
  PublicSitemapEntry[]
> {
  return findPublicServiceSitemapEntries();
}
