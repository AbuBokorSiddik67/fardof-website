import type { PrismaClient } from "../generated/prisma/client";
import {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSION_DESCRIPTIONS,
  ROLE_NAMES,
  type RoleName,
} from "../src/modules/auth/domain/permissions";

type IdentitySeedClient = Pick<
  PrismaClient,
  "permission" | "role" | "rolePermission"
>;

/**
 * Idempotent identity/permission bootstrap. Safe to run against production:
 * it only upserts roles, permissions, and their assignments, and never touches
 * content tables or existing admin users.
 */
export async function seedIdentityAndAccess(
  prisma: IdentitySeedClient,
): Promise<void> {
  for (const key of ALL_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key },
      update: { description: PERMISSION_DESCRIPTIONS[key] },
      create: { key, description: PERMISSION_DESCRIPTIONS[key] },
    });
  }

  const roleDescriptions: Record<RoleName, string> = {
    SUPER_ADMIN:
      "Full administrative access, including users, roles, permissions, and the audit log.",
    EDITOR:
      "Manages services and portfolio content within assigned permissions. Publishing is granted separately.",
  };

  for (const name of Object.values(ROLE_NAMES)) {
    await prisma.role.upsert({
      where: { name },
      update: { description: roleDescriptions[name] },
      create: { name, description: roleDescriptions[name] },
    });
  }

  const roles = await prisma.role.findMany({
    where: { name: { in: Object.values(ROLE_NAMES) } },
    select: { id: true, name: true },
  });
  const permissions = await prisma.permission.findMany({
    select: { id: true, key: true },
  });

  const roleIdByName = new Map(roles.map((role) => [role.name, role.id]));
  const permissionIdByKey = new Map(
    permissions.map((permission) => [permission.key, permission.id]),
  );

  for (const [roleName, permissionKeys] of Object.entries(
    DEFAULT_ROLE_PERMISSIONS,
  ) as [RoleName, readonly string[]][]) {
    const roleId = roleIdByName.get(roleName);

    if (!roleId) {
      throw new Error(`Seed role ${roleName} was not created.`);
    }

    for (const permissionKey of permissionKeys) {
      const permissionId = permissionIdByKey.get(permissionKey);

      if (!permissionId) {
        throw new Error(`Seed permission ${permissionKey} was not created.`);
      }

      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: { roleId, permissionId },
        },
        update: {},
        create: { roleId, permissionId },
      });
    }
  }
}
