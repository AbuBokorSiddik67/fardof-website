import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  absoluteSiteUrl,
  createPageMetadata,
  DEFAULT_OG_IMAGE_PATH,
  SITE_NAME,
} from "./seo";

describe("SEO metadata", () => {
  const siteUrl = "https://example.com";

  it("builds absolute URLs without duplicate separators", () => {
    assert.equal(absoluteSiteUrl("/about", siteUrl), "https://example.com/about");
    assert.equal(absoluteSiteUrl("portfolio", siteUrl), "https://example.com/portfolio");
  });

  it("produces canonical, Open Graph, and Twitter metadata", () => {
    const metadata = createPageMetadata(
      {
        title: "About us",
        description: "Learn about the company.",
        path: "/about",
      },
      siteUrl,
    );

    assert.equal(metadata.title, `About us | ${SITE_NAME}`);
    assert.equal(metadata.alternates?.canonical, "https://example.com/about");
    assert.equal(metadata.openGraph?.url, "https://example.com/about");
    assert.equal(metadata.openGraph?.siteName, SITE_NAME);
    assert.deepEqual(metadata.twitter, {
      card: "summary_large_image",
      title: `About us | ${SITE_NAME}`,
      description: "Learn about the company.",
      images: [`https://example.com${DEFAULT_OG_IMAGE_PATH}`],
    });
  });

  it("does not duplicate the site name in an existing title", () => {
    const metadata = createPageMetadata(
      {
        title: `Contact | ${SITE_NAME}`,
        description: "Contact the team.",
        path: "/contact",
      },
      siteUrl,
    );

    assert.equal(metadata.title, `Contact | ${SITE_NAME}`);
  });

  it("keeps a brand-first homepage title without appending the brand again", () => {
    const metadata = createPageMetadata(
      {
        title: `${SITE_NAME} | Engineering services`,
        description: "The homepage title.",
        path: "/",
      },
      siteUrl,
    );

    assert.equal(metadata.title, `${SITE_NAME} | Engineering services`);
  });

  it("uses a supplied image and article type", () => {
    const metadata = createPageMetadata(
      {
        title: "Case study",
        description: "A project case study.",
        path: "/portfolio/example",
        image: "/media/2026/01/example.webp",
        type: "article",
      },
      siteUrl,
    );

    const openGraph = metadata.openGraph as { type?: string };
    assert.equal(openGraph.type, "article");
    assert.deepEqual(metadata.openGraph?.images, [
      {
        url: "https://example.com/media/2026/01/example.webp",
        width: 1200,
        height: 630,
        alt: "Case study | FARDOF",
      },
    ]);
  });

  it("marks no-index pages explicitly", () => {
    const metadata = createPageMetadata(
      {
        title: "Admin",
        description: "Admin area.",
        path: "/admin",
        noIndex: true,
      },
      siteUrl,
    );

    assert.deepEqual(metadata.robots, {
      index: false,
      follow: false,
      nocache: true,
    });
  });
});
