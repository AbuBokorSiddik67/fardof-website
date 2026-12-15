import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

const skipReason = process.env.DATABASE_URL
  ? false
  : "DATABASE_URL is not configured";

describe("public portfolio queries (integration)", { skip: skipReason }, () => {
  type PrismaModule = typeof import("../../../lib/db");
  type QueryModule = typeof import("./public-project-queries");

  let prisma: PrismaModule["prisma"];
  let queries: QueryModule;
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const publishedSlug = `integration-project-published-${suffix}`;
  const draftSlug = `integration-project-draft-${suffix}`;
  const futureSlug = `integration-project-future-${suffix}`;
  const archivedSlug = `integration-project-archived-${suffix}`;
  const slugs = [publishedSlug, draftSlug, futureSlug, archivedSlug];
  const categorySlug = `integration-category-${suffix}`;
  const technologySlug = `integration-technology-${suffix}`;
  let categoryId = "";
  let technologyId = "";
  let coverMediaId = "";
  let galleryMediaId = "";

  before(async () => {
    process.env.APP_URL ??= "http://localhost:3000";
    process.env.AUTH_SECRET ??= "integration-test-secret-value";

    prisma = (await import("../../../lib/db")).prisma;
    queries = await import("./public-project-queries");

    const category = await prisma.projectCategory.create({
      data: {
        name: "Integration Category",
        slug: categorySlug,
        description: "Category used by integration tests.",
      },
    });
    const technology = await prisma.technology.create({
      data: {
        name: "Integration Technology",
        slug: technologySlug,
      },
    });
    const coverMedia = await prisma.mediaAsset.create({
      data: {
        storageKey: `integration/${suffix}/cover.webp`,
        originalFilename: "cover.webp",
        mimeType: "image/webp",
        byteSize: 1024,
        width: 1200,
        height: 800,
        altText: "Integration cover image",
      },
    });
    const galleryMedia = await prisma.mediaAsset.create({
      data: {
        storageKey: `integration/${suffix}/gallery.webp`,
        originalFilename: "gallery.webp",
        mimeType: "image/webp",
        byteSize: 1024,
        width: 1200,
        height: 800,
        altText: "Integration gallery image",
      },
    });

    categoryId = category.id;
    technologyId = technology.id;
    coverMediaId = coverMedia.id;
    galleryMediaId = galleryMedia.id;

    const baseData = {
      projectType: "PERSONAL" as const,
      summary: "Integration project summary.",
      overview: "Integration project overview.",
      challenge: "Integration project challenge.",
      solution: "Integration project solution.",
      features: ["Integration feature one", "Integration feature two"],
      outcome: "Integration project outcome.",
      sortOrder: 99,
      seoTitle: "Integration project SEO title",
      seoDescription: "Integration project SEO description.",
      clientName: "Hidden Integration Client",
      clientDisclosureApproved: false,
      liveDemoUrl: "http://untrusted.example.com/demo",
      repositoryUrl: "https://github.com/example/integration-repository",
    };

    await prisma.project.create({
      data: {
        ...baseData,
        title: "Integration Published Project",
        slug: publishedSlug,
        status: "PUBLISHED",
        publishedAt: new Date(Date.now() - 60 * 60 * 1000),
        categories: { create: [{ categoryId }] },
        technologies: { create: [{ technologyId }] },
        images: {
          create: [
            {
              mediaAssetId: galleryMediaId,
              altText: "Integration gallery screenshot",
              caption: "Gallery screenshot",
              sortOrder: 2,
              isCover: false,
            },
            {
              mediaAssetId: coverMediaId,
              altText: "Integration cover screenshot",
              sortOrder: 1,
              isCover: true,
            },
          ],
        },
      },
    });

    await prisma.project.create({
      data: {
        ...baseData,
        title: "Integration Draft Project",
        slug: draftSlug,
        status: "DRAFT",
        publishedAt: null,
        categories: { create: [{ categoryId }] },
      },
    });

    await prisma.project.create({
      data: {
        ...baseData,
        title: "Integration Future Project",
        slug: futureSlug,
        status: "PUBLISHED",
        publishedAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        categories: { create: [{ categoryId }] },
      },
    });

    await prisma.project.create({
      data: {
        ...baseData,
        title: "Integration Archived Project",
        slug: archivedSlug,
        status: "ARCHIVED",
        publishedAt: new Date(Date.now() - 60 * 60 * 1000),
        archivedAt: new Date(),
        categories: { create: [{ categoryId }] },
      },
    });
  });

  after(async () => {
    if (prisma) {
      await prisma.project.deleteMany({ where: { slug: { in: slugs } } });
      await prisma.mediaAsset.deleteMany({
        where: { id: { in: [coverMediaId, galleryMediaId] } },
      });
      await prisma.technology.deleteMany({ where: { id: technologyId } });
      await prisma.projectCategory.deleteMany({ where: { id: categoryId } });
      await prisma.$disconnect();
    }
  });

  it("lists only published, currently visible projects for a category", async () => {
    const result = await queries.listPublicProjects({
      category: categorySlug,
      limit: 24,
    });

    assert.equal(result.total, 1);
    assert.equal(result.items.length, 1);
    assert.equal(result.items[0]?.slug, publishedSlug);
  });

  it("returns full case-study detail with ordered gallery images", async () => {
    const project = await queries.getPublicProjectBySlug(publishedSlug);

    assert.equal(project?.title, "Integration Published Project");
    assert.equal(project?.challenge, "Integration project challenge.");
    assert.equal(project?.solution, "Integration project solution.");
    assert.deepEqual(project?.features, [
      "Integration feature one",
      "Integration feature two",
    ]);
    assert.deepEqual(
      project?.images.map((image) => image.sortOrder),
      [1, 2],
    );
    assert.equal(project?.coverImage?.altText, "Integration cover screenshot");
    assert.equal(project?.clientName, null);
    assert.equal(project?.liveDemoUrl, null);
    assert.equal(
      project?.repositoryUrl,
      "https://github.com/example/integration-repository",
    );
  });

  it("hides drafts, future publications, and archived projects", async () => {
    assert.equal(await queries.getPublicProjectBySlug(draftSlug), null);
    assert.equal(await queries.getPublicProjectBySlug(futureSlug), null);
    assert.equal(await queries.getPublicProjectBySlug(archivedSlug), null);
  });

  it("counts only publicly visible projects in category metadata", async () => {
    const categories = await queries.listPublicProjectCategories();
    const category = categories.find((item) => item.slug === categorySlug);

    assert.equal(category?.projectCount, 1);
  });

  it("serves the published project through the public API routes", async () => {
    const listRoute = await import("../../../app/api/v1/portfolio/route");
    const detailRoute = await import(
      "../../../app/api/v1/portfolio/[slug]/route"
    );

    const listResponse = await listRoute.GET(
      new Request(
        `http://localhost/api/v1/portfolio?category=${categorySlug}&limit=24`,
      ),
    );
    const listBody = (await listResponse.json()) as {
      success: boolean;
      data: Array<{ slug: string }>;
      meta: { total: number };
    };

    assert.equal(listResponse.status, 200);
    assert.equal(listBody.success, true);
    assert.equal(listBody.meta.total, 1);
    assert.equal(listBody.data[0]?.slug, publishedSlug);

    const detailResponse = await detailRoute.GET(
      new Request(`http://localhost/api/v1/portfolio/${publishedSlug}`),
      { params: Promise.resolve({ slug: publishedSlug }) },
    );
    const detailBody = (await detailResponse.json()) as {
      success: boolean;
      data: { slug: string };
    };

    assert.equal(detailResponse.status, 200);
    assert.equal(detailBody.data.slug, publishedSlug);

    const draftResponse = await detailRoute.GET(
      new Request(`http://localhost/api/v1/portfolio/${draftSlug}`),
      { params: Promise.resolve({ slug: draftSlug }) },
    );

    assert.equal(draftResponse.status, 404);
  });

  it("rejects invalid portfolio query parameters", async () => {
    const listRoute = await import("../../../app/api/v1/portfolio/route");
    const response = await listRoute.GET(
      new Request("http://localhost/api/v1/portfolio?limit=999"),
    );

    assert.equal(response.status, 422);
  });
});
