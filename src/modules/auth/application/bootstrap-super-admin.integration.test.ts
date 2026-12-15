import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { BootstrapError, createFirstSuperAdmin } from "./bootstrap-super-admin";

const skipReason = process.env.DATABASE_URL
  ? false
  : "DATABASE_URL is not configured";

class RollbackTestTransaction extends Error {
  override name = "RollbackTestTransaction";
}

describe("createFirstSuperAdmin (integration)", { skip: skipReason }, () => {
  type PrismaModule = typeof import("../../../lib/db");

  let prisma: PrismaModule["prisma"];

  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const email = `bootstrap-${suffix}@example.com`;
  const secondEmail = `bootstrap-second-${suffix}@example.com`;

  before(async () => {
    prisma = (await import("../../../lib/db")).prisma;
  });

  after(async () => {
    if (prisma) {
      await prisma.$disconnect();
    }
  });

  it("creates the first Super Admin and refuses a second bootstrap", async (t) => {
    const existingSuperAdmins = await prisma.userRole.count({
      where: { role: { name: "SUPER_ADMIN" } },
    });

    if (existingSuperAdmins > 0) {
      t.skip(
        "A Super Admin already exists in this database; bootstrap is intentionally one-time.",
      );
      return;
    }

    await assert.rejects(
      prisma.$transaction(async (transaction) => {
        const created = await createFirstSuperAdmin(
          {
            email,
            name: "Bootstrap Owner",
            password: "BootstrapPassword9",
          },
          transaction,
          { hashPassword: async () => "test-only-hash" },
        );

        const savedUser = await transaction.user.findUniqueOrThrow({
          where: { id: created.userId },
          select: {
            email: true,
            name: true,
            passwordHash: true,
            isActive: true,
            roles: { select: { role: { select: { name: true } } } },
          },
        });

        assert.equal(savedUser.email, email);
        assert.equal(savedUser.name, "Bootstrap Owner");
        assert.equal(savedUser.passwordHash, "test-only-hash");
        assert.equal(savedUser.isActive, true);
        assert.deepEqual(
          savedUser.roles.map((assignment) => assignment.role.name),
          ["SUPER_ADMIN"],
        );

        const auditEvent = await transaction.auditLog.findFirst({
          where: { entityType: "User", entityId: created.userId },
        });

        assert.ok(auditEvent);
        assert.equal(auditEvent.action, "USER_CREATED");

        await assert.rejects(
          createFirstSuperAdmin(
            {
              email: secondEmail,
              name: "Second Owner",
              password: "BootstrapPassword9",
            },
            transaction,
            { hashPassword: async () => "test-only-hash" },
          ),
          (error: unknown) => {
            assert.ok(error instanceof BootstrapError);
            assert.match(error.message, /already exists/i);
            return true;
          },
        );

        throw new RollbackTestTransaction();
      }),
      RollbackTestTransaction,
    );

    assert.equal(
      await prisma.user.findUnique({ where: { email } }),
      null,
      "the test transaction must not leave a bootstrap account behind",
    );
  });
});
