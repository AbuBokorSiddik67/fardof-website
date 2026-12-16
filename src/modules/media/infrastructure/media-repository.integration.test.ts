import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

const skipReason = process.env.DATABASE_URL
  ? false
  : "DATABASE_URL is not configured";

describe("media delivery visibility (integration)", { skip: skipReason }, () => {
  type PrismaModule = typeof import("../../../lib/db");
  type RepositoryModule = typeof import("./media-repository");

  let prisma: PrismaModule["prisma"];
  let repository: RepositoryModule;

  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const prefix = `integration/media-${suffix}`;
  const projectSlugs = [
    `media-published-${suffix}`,
    `media-draft-${suffix}`,
    `media-undisclosed-${suffix}`,
    `media-future-${suffix}`,
  ];

  let projectImageId = "";
  let approvedLogoId = "";
  let draftImageId = "";
  let undisclosedLogoId = "";
  let futureImageId = "";
  let unusedMediaId = "";
  const mediaIds: string[] = [];

  async function createMedia(name: string) {
    const media = await prisma.mediaAsset.create({
      data: {
        storageKey: `${prefix}/${name}.png`,
        originalFilename: `${name}.png`,
        mimeType: "image/png",
        byteSize: 128,
        altText: `Integration ${name} image`,
      },
    });
    mediaIds.push(media.id);
    return media;
  }

  before(async () => {
    process.env.APP_URL ??= "http://localhost:3000";
    process.env.AUTH_SECRET ??= "integration-test-secret-value";

    prisma = (await import("../../../lib/db")).prisma;
    repository = await import("./media-repository");

    const [publishedImage, approvedLogo, draftImage, undisclosedLogo, futureImage, unused] =
      await Promise.all([
        createMedia("published-image"),
        createMedia("approved-logo"),
        createMedia("draft-image"),
        createMedia("undisclosed-logo"),
        createMedia("future-image"),
        createMedia("unused"),
      ]);

    projectImageId = publishedImage.id;
    approvedLogoId = approvedLogo.id;
    draftImageId = draftImage.id;
    undisclosedLogoId = undisclosedLogo.id;
    futureImageId = futureImage.id;
    unusedMediaId = unused.id;

    const baseProject = {
      projectType: "PERSONAL" as const,
      summary: "Integration media visibility project.",
      overview: "Integration media visibility overview.",
    };

    await prisma.project.create({
      data: {
        ...baseProject,
        title: "Media Published Project",
        slug: projectSlugs[0],
        status: "PUBLISHED",
        publishedAt: new Date(Date.now() - 60 * 60 * 1000),
        clientLogoId: approvedLogo.id,
        clientDisclosureApproved: true,
        images: {
          create: {
            mediaAssetId: publishedImage.id,
            altText: "Published project image",
          },
        },
      },
    });

    await prisma.project.create({
      data: {
        ...baseProject,
        title: "Media Draft Project",
        slug: projectSlugs[1],
        status: "DRAFT",
        publishedAt: null,
        images: {
          create: {
            mediaAssetId: draftImage.id,
            altText: "Draft project image",
          },
        },
      },
    });

    await prisma.project.create({
      data: {
        ...baseProject,
        title: "Media Undisclosed Project",
        slug: projectSlugs[2],
        status: "PUBLISHED",
        publishedAt: new Date(Date.now() - 60 * 60 * 1000),
        clientLogoId: undisclosedLogo.id,
        clientDisclosureApproved: false,
      },
    });

    await prisma.project.create({
      data: {
        ...baseProject,
        title: "Media Future Project",
        slug: projectSlugs[3],
        status: "PUBLISHED",
        publishedAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        images: {
          create: {
            mediaAssetId: futureImage.id,
            altText: "Future project image",
          },
        },
      },
    });
  });

  after(async () => {
    if (prisma) {
      await prisma.project.deleteMany({
        where: { slug: { in: projectSlugs } },
      });
      await prisma.mediaAsset.deleteMany({
        where: { id: { in: mediaIds } },
      });
      await prisma.$disconnect();
    }
  });

  it("allows only assets referenced by currently published content", async () => {
    const rows = await Promise.all(
      [
        ["published-image", projectImageId],
        ["approved-logo", approvedLogoId],
        ["draft-image", draftImageId],
        ["undisclosed-logo", undisclosedLogoId],
        ["future-image", futureImageId],
        ["unused", unusedMediaId],
      ].map(async ([name, id]) => {
        const media = await repository.findMediaAssetByStorageKey(
          `${prefix}/${name}.png`,
        );
        assert.equal(media?.id, id);
        return media?.isPublic;
      }),
    );

    assert.deepEqual(rows, [true, true, false, false, false, false]);
  });

  it("returns null for unknown storage keys", async () => {
    const media = await repository.findMediaAssetByStorageKey(
      `${prefix}/missing.png`,
    );
    assert.equal(media, null);
  });
});
