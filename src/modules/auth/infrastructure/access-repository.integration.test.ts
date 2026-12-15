import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

const skipReason = process.env.DATABASE_URL
  ? false
  : "DATABASE_URL is not configured";

describe("findAccessActorByUserId (integration)", { skip: skipReason }, () => {
  type PrismaModule = typeof import("../../../lib/db");
  type AccessRepository =
    typeof import("./access-repository");
  type PermissionsModule = typeof import("../domain/permissions");

  let prisma: PrismaModule["prisma"];
  let findAccessActorByUserId: AccessRepository["findAccessActorByUserId"];
  let ALL_PERMISSIONS: PermissionsModule["ALL_PERMISSIONS"];
  let PERMISSIONS: PermissionsModule["PERMISSIONS"];

  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const editorEmail = `editor-${suffix}@example.com`;
  const superAdminEmail = `super-admin-${suffix}@example.com`;
  const inactiveEmail = `inactive-${suffix}@example.com`;
  const rolelessEmail = `roleless-${suffix}@example.com`;

  before(async () => {
    prisma = (await import("../../../lib/db")).prisma;
    findAccessActorByUserId = (await import("./access-repository"))
      .findAccessActorByUserId;
    const permissions = await import("../domain/permissions");
    ALL_PERMISSIONS = permissions.ALL_PERMISSIONS;
    PERMISSIONS = permissions.PERMISSIONS;

    const roles = await prisma.role.findMany({
      where: { name: { in: ["EDITOR", "SUPER_ADMIN"] } },
      select: { id: true, name: true },
    });

    if (roles.length !== 2) {
      throw new Error("Identity seed data is required for this test.");
    }

    const editorRole = roles.find((role) => role.name === "EDITOR");
    const superAdminRole = roles.find((role) => role.name === "SUPER_ADMIN");

    if (!editorRole || !superAdminRole) {
      throw new Error("Expected seeded EDITOR and SUPER_ADMIN roles.");
    }

    await prisma.user.create({
      data: {
        email: editorEmail,
        name: "Test Editor",
        roles: { create: { roleId: editorRole.id } },
      },
    });
    await prisma.user.create({
      data: {
        email: superAdminEmail,
        name: "Test Super Admin",
        roles: { create: { roleId: superAdminRole.id } },
      },
    });
    await prisma.user.create({
      data: {
        email: inactiveEmail,
        name: "Inactive Editor",
        isActive: false,
        roles: { create: { roleId: editorRole.id } },
      },
    });
    await prisma.user.create({
      data: {
        email: rolelessEmail,
        name: "Roleless User",
      },
    });
  });

  after(async () => {
    if (prisma) {
      await prisma.user.deleteMany({
        where: {
          email: {
            in: [editorEmail, superAdminEmail, inactiveEmail, rolelessEmail],
          },
        },
      });
      await prisma.$disconnect();
    }
  });

  it("loads an Editor's roles and content permissions from the database", async () => {
    const user = await prisma.user.findUniqueOrThrow({
      where: { email: editorEmail },
      select: { id: true },
    });

    const actor = await findAccessActorByUserId(user.id);

    assert.ok(actor);
    assert.deepEqual(actor.roles, ["EDITOR"]);
    assert.ok(actor.permissions.includes(PERMISSIONS.PORTFOLIO_READ));
    assert.ok(actor.permissions.includes(PERMISSIONS.PORTFOLIO_UPDATE));
    assert.equal(actor.permissions.includes(PERMISSIONS.PORTFOLIO_PUBLISH), false);
    assert.equal(actor.permissions.includes(PERMISSIONS.USER_MANAGE), false);
    assert.equal(actor.permissions.includes(PERMISSIONS.AUDIT_READ), false);
  });

  it("grants the full permission set to a Super Admin", async () => {
    const user = await prisma.user.findUniqueOrThrow({
      where: { email: superAdminEmail },
      select: { id: true },
    });

    const actor = await findAccessActorByUserId(user.id);

    assert.ok(actor);
    assert.deepEqual(actor.roles, ["SUPER_ADMIN"]);
    assert.equal(actor.permissions.length, ALL_PERMISSIONS.length);

    for (const permission of ALL_PERMISSIONS) {
      assert.ok(
        actor.permissions.includes(permission),
        `Super Admin missing ${permission}`,
      );
    }
  });

  it("returns null for an inactive user", async () => {
    const user = await prisma.user.findUniqueOrThrow({
      where: { email: inactiveEmail },
      select: { id: true },
    });

    assert.equal(await findAccessActorByUserId(user.id), null);
  });

  it("returns an empty access set for a user without roles", async () => {
    const user = await prisma.user.findUniqueOrThrow({
      where: { email: rolelessEmail },
      select: { id: true },
    });

    const actor = await findAccessActorByUserId(user.id);

    assert.ok(actor);
    assert.deepEqual(actor.roles, []);
    assert.deepEqual(actor.permissions, []);
  });
});
