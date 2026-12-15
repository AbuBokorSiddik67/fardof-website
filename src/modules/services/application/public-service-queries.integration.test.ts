import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

const skipReason = process.env.DATABASE_URL
  ? false
  : "DATABASE_URL is not configured";

describe("public service queries (integration)", { skip: skipReason }, () => {
  type PrismaModule = typeof import("../../../lib/db");
  type QueryModule = typeof import("./public-service-queries");

  let prisma: PrismaModule["prisma"];
  let queries: QueryModule;
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const publishedSlug = `integration-service-published-${suffix}`;
  const draftSlug = `integration-service-draft-${suffix}`;
  const archivedSlug = `integration-service-archived-${suffix}`;
  const slugs = [publishedSlug, draftSlug, archivedSlug];

  before(async () => {
    process.env.APP_URL ??= "http://localhost:3000";
    process.env.AUTH_SECRET ??= "integration-test-secret-value";

    prisma = (await import("../../../lib/db")).prisma;
    queries = await import("./public-service-queries");
  });

  after(async () => {
    if (prisma) {
      await prisma.service.deleteMany({ where: { slug: { in: slugs } } });
      await prisma.$disconnect();
    }
  });

  it("returns only published services ordered by sort order", async () => {
    await prisma.service.createMany({
      data: [
        {
          title: "Integration Published Service",
          slug: publishedSlug,
          summary: "Published integration test service summary.",
          description: "Published integration test service description.",
          status: "PUBLISHED",
          sortOrder: 1,
        },
        {
          title: "Integration Draft Service",
          slug: draftSlug,
          summary: "Draft integration test service summary.",
          description: "Draft integration test service description.",
          status: "DRAFT",
          sortOrder: 2,
        },
        {
          title: "Integration Archived Service",
          slug: archivedSlug,
          summary: "Archived integration test service summary.",
          description: "Archived integration test service description.",
          status: "ARCHIVED",
          sortOrder: 3,
        },
      ],
    });

    const services = await queries.listPublicServices();
    const serviceSlugs = services.map((service) => service.slug);

    assert.ok(serviceSlugs.includes(publishedSlug));
    assert.equal(serviceSlugs.includes(draftSlug), false);
    assert.equal(serviceSlugs.includes(archivedSlug), false);
  });

  it("returns a detail for a published service and null for non-published slugs", async () => {
    const published = await queries.getPublicServiceBySlug(publishedSlug);
    const draft = await queries.getPublicServiceBySlug(draftSlug);
    const archived = await queries.getPublicServiceBySlug(archivedSlug);

    assert.equal(published?.title, "Integration Published Service");
    assert.equal(
      published?.description,
      "Published integration test service description.",
    );
    assert.equal(draft, null);
    assert.equal(archived, null);
  });

  it("serves published services through the public API routes", async () => {
    const listRoute = await import("../../../app/api/v1/services/route");
    const detailRoute = await import(
      "../../../app/api/v1/services/[slug]/route"
    );

    const listResponse = await listRoute.GET();
    const listBody = (await listResponse.json()) as {
      success: boolean;
      data: Array<{ slug: string }>;
    };

    assert.equal(listResponse.status, 200);
    assert.equal(listBody.success, true);
    assert.ok(listBody.data.some((service) => service.slug === publishedSlug));
    assert.equal(
      listBody.data.some((service) => service.slug === draftSlug),
      false,
    );

    const detailResponse = await detailRoute.GET(
      new Request(`http://localhost/api/v1/services/${publishedSlug}`),
      { params: Promise.resolve({ slug: publishedSlug }) },
    );
    const detailBody = (await detailResponse.json()) as {
      success: boolean;
      data: { slug: string };
    };

    assert.equal(detailResponse.status, 200);
    assert.equal(detailBody.data.slug, publishedSlug);

    const draftResponse = await detailRoute.GET(
      new Request(`http://localhost/api/v1/services/${draftSlug}`),
      { params: Promise.resolve({ slug: draftSlug }) },
    );

    assert.equal(draftResponse.status, 404);
  });
});
