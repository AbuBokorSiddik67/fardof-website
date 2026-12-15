import type { Metadata } from "next";

import { BRAND } from "@/lib/brand";
import { getServerEnv } from "@/lib/env";

export const SITE_NAME = BRAND.name;
export const DEFAULT_TITLE = `${BRAND.name} | ${BRAND.tagline}`;
export const DEFAULT_DESCRIPTION =
  "Enterprise software engineering, AI automation, and cloud & application security solutions.";
export const DEFAULT_OG_IMAGE_PATH = "/opengraph-image";
export const SOCIAL_IMAGE_WIDTH = 1200;
export const SOCIAL_IMAGE_HEIGHT = 630;

export interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  /** Absolute or site-relative image path. Defaults to the generated OG image. */
  image?: string | null;
  type?: "website" | "article";
  noIndex?: boolean;
}

export function absoluteSiteUrl(path: string, siteUrl: string): string {
  return new URL(path, siteUrl).toString();
}

/**
 * Pure metadata builder. Keeping the URL base explicit makes the canonical,
 * Open Graph, and Twitter output deterministic and unit-testable without
 * loading the application environment.
 */
/**
 * Public inner pages use `<page subject> | FARDOF`: the unique subject comes
 * first so browser tabs and search results keep it visible, while the brand is
 * the stable suffix. The homepage intentionally leads with the brand, and
 * `DEFAULT_TITLE` does the same as the generic fallback.
 */
export function createPageMetadata(
  input: PageMetadataInput,
  siteUrl: string,
): Metadata {
  const canonical = absoluteSiteUrl(input.path, siteUrl);
  const imagePath = input.image ?? DEFAULT_OG_IMAGE_PATH;
  const image = absoluteSiteUrl(imagePath, siteUrl);
  const title = input.title.includes(SITE_NAME)
    ? input.title
    : `${input.title} | ${SITE_NAME}`;

  return {
    title,
    description: input.description,
    alternates: { canonical },
    openGraph: {
      type: input.type ?? "website",
      url: canonical,
      title,
      description: input.description,
      siteName: SITE_NAME,
      locale: "en_US",
      images: [
        {
          url: image,
          width: SOCIAL_IMAGE_WIDTH,
          height: SOCIAL_IMAGE_HEIGHT,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: input.description,
      images: [image],
    },
    ...(input.noIndex
      ? { robots: { index: false, follow: false, nocache: true } }
      : {}),
  };
}

/** Runtime metadata helper for public pages. */
export function buildPageMetadata(input: PageMetadataInput): Metadata {
  return createPageMetadata(input, getServerEnv().APP_URL);
}

export function getSiteUrl(): string {
  return getServerEnv().APP_URL;
}
