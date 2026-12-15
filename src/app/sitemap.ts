import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { getSiteUrl } from "@/lib/seo";
import { listPublicProjectSitemapEntries } from "@/modules/portfolio/application/public-project-queries";
import { listPublicServiceSitemapEntries } from "@/modules/services/application/public-service-queries";

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/services", changeFrequency: "weekly", priority: 0.9 },
  { path: "/portfolio", changeFrequency: "weekly", priority: 0.9 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
];

/**
 * The sitemap is request-time because published content lives in PostgreSQL
 * and can change through the CMS without a rebuild. Only public routes are
 * listed; drafts, archived projects, admin pages, APIs, and media are omitted.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const baseUrl = getSiteUrl();
  const [services, projects] = await Promise.all([
    listPublicServiceSitemapEntries(),
    listPublicProjectSitemapEntries(),
  ]);

  return [
    ...STATIC_ROUTES.map((route) => ({
      url: new URL(route.path, baseUrl).toString(),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...services.map((service) => ({
      url: new URL(`/services/${service.slug}`, baseUrl).toString(),
      lastModified: service.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...projects.map((project) => ({
      url: new URL(`/portfolio/${project.slug}`, baseUrl).toString(),
      lastModified: project.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
