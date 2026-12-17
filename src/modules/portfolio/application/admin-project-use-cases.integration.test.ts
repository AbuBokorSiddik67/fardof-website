import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";

import type { AccessActor } from "../../auth/domain/authorization";

const skipReason = process.env.DATABASE_URL
  ? false
  : "DATABASE_URL is not configured";

describe("admin portfolio use cases (integration)", { skip: skipReason }, () => {
  type PrismaModule = typeof import("../../../lib/db");
  type UseCases = typeof import("./admin-project-use-cases");
  type AuthorizationModule = typeof import("../../auth/domain/authorization");
  type PermissionsModule = typeof import("../../auth/domain/permissions");
  type PublicQueries = typeof import("./public-project-queries");
  type UsersUseCases = typeof import("../../users/application/admin-user-use-cases");

  let prisma: PrismaModule["prisma"];
  let useCases: UseCases;
  let AuthorizationError: AuthorizationModule["AuthorizationError"];
  let permissions: PermissionsModule;
  let getPublicProjectBySlug: PublicQueries["getPublicProjectBySlug"];
  let listAdminUsers: UsersUseCases["listAdminUsers"];

  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const slug = `integration-admin-project-${suffix}`;
  const categorySlug = `integration-admin-category-${suffix}`;
  const userEmail = `integration-admin-${suffix}@example.com`;

  let userId = "";
  let categoryId = "";
  let projectId = "";
  let coverMediaId = "";
  let secondMediaId = "";

  let superActor: AccessActor;
  let editorActor: AccessActor;
  let mediaStorageDir = "";

  before(async () => {
    process.env.APP_URL ??= "http://localhost:3000";
    process.env.AUTH_SECRET ??= "integration-test-secret-value";
    mediaStorageDir = await mkdtemp(path.join(tmpdir(), "project-upload-test-"));
    process.env.MEDIA_STORAGE_DIR = mediaStorageDir;

    prisma = (await import("../../../lib/db")).prisma;
    useCases = await import("./admin-project-use-cases");
    const authorization = await import("../../auth/domain/authorization");
    AuthorizationError = authorization.AuthorizationError;
    permissions = await import("../../auth/domain/permissions");
    getPublicProjectBySlug = (await import("./public-project-queries"))
      .getPublicProjectBySlug;
    listAdminUsers = (await import("../../users/application/admin-user-use-cases"))
      .listAdminUsers;

    const superRole = await prisma.role.findUniqueOrThrow({
      where: { name: permissions.ROLE_NAMES.SUPER_ADMIN },
      select: { id: true },
    });
    const user = await prisma.user.create({
      data: {
        email: userEmail,
        name: "Integration Admin",
        roles: { create: { roleId: superRole.id } },
      },
      select: { id: true },
    });
    userId = user.id;

    const category = await prisma.projectCategory.create({
      data: {
        name: "Integration Admin Category",
        slug: categorySlug,
      },
      select: { id: true },
    });
    categoryId = category.id;

    const cover = await prisma.mediaAsset.create({
      data: {
        storageKey: `integration/${suffix}/admin-cover.webp`,
        originalFilename: "admin-cover.webp",
        mimeType: "image/webp",
        byteSize: 1024,
        altText: "Admin integration cover",
      },
      select: { id: true },
    });
    const second = await prisma.mediaAsset.create({
      data: {
        storageKey: `integration/${suffix}/admin-second.webp`,
        originalFilename: "admin-second.webp",
        mimeType: "image/webp",
        byteSize: 1024,
        altText: "Admin integration second image",
      },
      select: { id: true },
    });
    coverMediaId = cover.id;
    secondMediaId = second.id;

    superActor = {
      id: userId,
      email: userEmail,
      isActive: true,
      roles: [permissions.ROLE_NAMES.SUPER_ADMIN],
      permissions: permissions.ALL_PERMISSIONS,
    };

    editorActor = {
      id: "integration-editor",
      email: "editor@example.com",
      isActive: true,
      roles: [permissions.ROLE_NAMES.EDITOR],
      permissions: [
        permissions.PERMISSIONS.PORTFOLIO_READ,
        permissions.PERMISSIONS.PORTFOLIO_CREATE,
        permissions.PERMISSIONS.PORTFOLIO_UPDATE,
      ],
    };
  });

  after(async () => {
    if (prisma) {
      await prisma.auditLog.deleteMany({ where: { actorId: userId } });
      await prisma.project.deleteMany({ where: { slug } });
      await prisma.mediaAsset.deleteMany({
        where: { id: { in: [coverMediaId, secondMediaId] } },
      });
      await prisma.projectCategory.deleteMany({ where: { slug: categorySlug } });
      await prisma.user.deleteMany({ where: { email: userEmail } });
      await prisma.$disconnect();
    }

    if (mediaStorageDir) {
      await rm(mediaStorageDir, { recursive: true, force: true });
    }
  });

  function projectInput() {
    return {
      title: "Integration Admin Project",
      slug,
      projectType: "PERSONAL",
      summary: "Integration test project summary.",
      overview: "Integration test project overview with enough detail.",
      challenge: "",
      solution: "",
      features: [],
      outcome: "",
      clientName: "",
      clientDisclosureApproved: false,
      liveDemoUrl: "",
      repositoryUrl: "",
      categoryIds: [categoryId],
      technologyIds: [],
      isFeatured: false,
      seoTitle: "",
      seoDescription: "",
    };
  }

  it("creates a draft, blocks publishing without a cover, then publishes", async () => {
    const created = await useCases.createAdminProject(superActor, projectInput());
    projectId = created.id;

    const draft = await useCases.getAdminProject(superActor, projectId);
    assert.equal(draft?.status, "DRAFT");

    await assert.rejects(
      () =>
        useCases.changeAdminProjectStatus(superActor, {
          id: projectId,
          action: "publish",
        }),
      (error: unknown) => error instanceof useCases.ProjectNotPublishableError,
    );

    await useCases.addProjectImage(superActor, {
      projectId,
      mediaAssetId: coverMediaId,
      altText: "Dashboard showing the published project",
      caption: "",
      isCover: true,
    });

    await useCases.changeAdminProjectStatus(superActor, {
      id: projectId,
      action: "publish",
    });

    const published = await useCases.getAdminProject(superActor, projectId);
    assert.equal(published?.status, "PUBLISHED");
    assert.ok(published?.publishedAt);

    const publicProject = await getPublicProjectBySlug(slug);
    assert.ok(publicProject);
  });

  it("keeps publication state when editing and supports feature toggles", async () => {
    await useCases.updateAdminProject(superActor, projectId, {
      ...projectInput(),
      title: "Integration Admin Project Updated",
    });

    const updated = await useCases.getAdminProject(superActor, projectId);
    assert.equal(updated?.status, "PUBLISHED");
    assert.equal(updated?.title, "Integration Admin Project Updated");

    await useCases.changeAdminProjectStatus(superActor, {
      id: projectId,
      action: "feature",
    });
    assert.equal(
      (await useCases.getAdminProject(superActor, projectId))?.isFeatured,
      true,
    );

    await useCases.changeAdminProjectStatus(superActor, {
      id: projectId,
      action: "unfeature",
    });
    assert.equal(
      (await useCases.getAdminProject(superActor, projectId))?.isFeatured,
      false,
    );
  });

  it("orders gallery images and keeps a single cover", async () => {
    const second = await useCases.addProjectImage(superActor, {
      projectId,
      mediaAssetId: secondMediaId,
      altText: "Second integration image",
      caption: "",
      isCover: false,
    });

    await useCases.moveProjectImage(superActor, {
      projectId,
      imageId: second.id,
      direction: "up",
    });

    const images = await useCases.getAdminProjectImages(superActor, projectId);
    assert.equal(images.length, 2);
    assert.equal(images[0]?.id, second.id);
    assert.equal(images.filter((image) => image.isCover).length, 1);

    await useCases.removeProjectImage(superActor, {
      projectId,
      imageId: second.id,
    });
    const remaining = await useCases.getAdminProjectImages(
      superActor,
      projectId,
    );
    assert.equal(remaining.length, 1);
    assert.deepEqual(
      remaining.map((image) => image.sortOrder),
      [0],
    );
  });

  it("unpublishes and archives without deleting the project", async () => {
    await useCases.changeAdminProjectStatus(superActor, {
      id: projectId,
      action: "unpublish",
    });
    assert.equal(await getPublicProjectBySlug(slug), null);

    await useCases.changeAdminProjectStatus(superActor, {
      id: projectId,
      action: "archive",
    });

    const archived = await useCases.getAdminProject(superActor, projectId);
    assert.equal(archived?.status, "ARCHIVED");
    assert.ok(archived?.archivedAt);
    assert.equal(await getPublicProjectBySlug(slug), null);
  });

  it("enforces permissions for publishing and user administration", async () => {
    await assert.rejects(
      () =>
        useCases.changeAdminProjectStatus(editorActor, {
          id: projectId,
          action: "publish",
        }),
      (error: unknown) => error instanceof AuthorizationError,
    );

    await assert.rejects(
      () => listAdminUsers(editorActor, {}),
      (error: unknown) => error instanceof AuthorizationError,
    );
  });

  it("uploads a cover image directly while creating a project and serves it publicly", async () => {
    const uploadSlug = `integration-upload-${suffix}`;
    const pngBytes = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    let uploadedStorageKey = "";

    try {
      const created = await useCases.createAdminProject(
        superActor,
        {
          ...projectInput(),
          title: "Integration Upload Project",
          slug: uploadSlug,
        },
        {
          file: new File([pngBytes], "dashboard.png", { type: "image/png" }),
          imageAltText: "Dashboard screenshot",
          imageCaption: "Main dashboard",
          imageIsCover: false,
        },
      );

      const draft = await useCases.getAdminProject(superActor, created.id);
      assert.equal(draft?.images.length, 1);
      assert.equal(draft?.images[0]?.isCover, true);
      assert.equal(draft?.images[0]?.altText, "Dashboard screenshot");
      uploadedStorageKey = draft?.images[0]?.media.storageKey ?? "";
      assert.match(uploadedStorageKey, /\.png$/);

      await useCases.changeAdminProjectStatus(superActor, {
        id: created.id,
        action: "publish",
      });

      const published = await getPublicProjectBySlug(uploadSlug);
      assert.equal(published?.coverImage?.altText, "Dashboard screenshot");
      assert.equal(
        published?.coverImage?.media.storageKey,
        uploadedStorageKey,
      );

      await assert.rejects(
        () =>
          useCases.createAdminProject(
            editorActor,
            {
              ...projectInput(),
              title: "Editor Upload Project",
              slug: `${uploadSlug}-editor`,
            },
            {
              file: new File([pngBytes], "dashboard.png", {
                type: "image/png",
              }),
              imageAltText: "Editor upload attempt",
            },
          ),
        (error: unknown) => error instanceof AuthorizationError,
      );
      assert.equal(
        await prisma.project.findUnique({
          where: { slug: `${uploadSlug}-editor` },
          select: { id: true },
        }),
        null,
      );
    } finally {
      await prisma.project.deleteMany({ where: { slug: uploadSlug } });
      await prisma.project.deleteMany({
        where: { slug: `${uploadSlug}-editor` },
      });
      if (uploadedStorageKey) {
        await prisma.mediaAsset.deleteMany({
          where: { storageKey: uploadedStorageKey },
        });
      }
    }
  });
});
