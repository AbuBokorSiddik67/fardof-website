import assert from "node:assert/strict";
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

  before(async () => {
    process.env.APP_URL ??= "http://localhost:3000";
    process.env.AUTH_SECRET ??= "integration-test-secret-value";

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
});
