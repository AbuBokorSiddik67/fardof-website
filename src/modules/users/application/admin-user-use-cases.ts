import { prisma } from "@/lib/db";
import type { AccessActor } from "@/modules/auth/domain/authorization";
import { requirePermission } from "@/modules/auth/domain/authorization";
import {
  ALL_PERMISSIONS,
  PERMISSIONS,
  ROLE_NAMES,
} from "@/modules/auth/domain/permissions";
import { hashPassword } from "@/modules/auth/infrastructure/password";
import { recordAuditEvent } from "@/modules/audit/application/record-audit-event";
import type {
  AdminPermissionOption,
  AdminRoleRecord,
  AdminUserListResult,
  AdminUserRecord,
} from "@/modules/users/domain/admin-user";
import {
  countOtherActiveSuperAdmins,
  createUserRecord,
  findAdminRoles,
  findAdminUserById,
  findAdminUsers,
  findPermissionIdsByKeys,
  findPermissionOptions,
  findRoleIdsByNames,
  findRoleWithPermissions,
  findUserIdByEmail,
  replaceRolePermissions,
  replaceUserRoles,
  updateUserRecord,
} from "@/modules/users/infrastructure/admin-user-repository";
import {
  adminUserCreateSchema,
  adminUserListQuerySchema,
  adminUserUpdateSchema,
  rolePermissionUpdateSchema,
  uniqueRoleNames,
} from "@/modules/users/validation/admin-user";

export class UserNotFoundError extends Error {
  constructor() {
    super("The user could not be found.");
    this.name = "UserNotFoundError";
  }
}

export class UserEmailConflictError extends Error {
  constructor() {
    super("An account with this email already exists.");
    this.name = "UserEmailConflictError";
  }
}

export class InvalidRoleError extends Error {
  constructor() {
    super("One or more assigned roles are invalid.");
    this.name = "InvalidRoleError";
  }
}

export class LastSuperAdminError extends Error {
  constructor() {
    super("At least one active Super Admin must remain.");
    this.name = "LastSuperAdminError";
  }
}

export class SelfDeactivationError extends Error {
  constructor() {
    super("You cannot deactivate your own account.");
    this.name = "SelfDeactivationError";
  }
}

export class RoleNotFoundError extends Error {
  constructor() {
    super("The role could not be found.");
    this.name = "RoleNotFoundError";
  }
}

export class RoleLockedError extends Error {
  constructor() {
    super("The Super Admin role permissions are fixed.");
    this.name = "RoleLockedError";
  }
}

export class InvalidPermissionError extends Error {
  constructor() {
    super("One or more permissions are invalid.");
    this.name = "InvalidPermissionError";
  }
}

async function resolveRoles(roleNames: string[]) {
  const unique = uniqueRoleNames(roleNames);
  const roles = await findRoleIdsByNames(unique);

  if (roles.length !== unique.length) {
    throw new InvalidRoleError();
  }

  return roles;
}

export async function listAdminUsers(
  actor: AccessActor,
  input: unknown,
): Promise<AdminUserListResult> {
  requirePermission(actor, PERMISSIONS.USER_READ);
  const query = adminUserListQuerySchema.parse(input);

  return findAdminUsers({
    query: query.q,
    page: query.page,
    limit: query.limit,
  });
}

export async function getAdminUser(
  actor: AccessActor,
  id: string,
): Promise<AdminUserRecord | null> {
  requirePermission(actor, PERMISSIONS.USER_READ);
  return findAdminUserById(id);
}

export async function createAdminUser(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string; email: string }> {
  requirePermission(actor, PERMISSIONS.USER_MANAGE);
  const data = adminUserCreateSchema.parse(input);
  const roles = await resolveRoles(data.roleNames);

  if (await findUserIdByEmail(data.email)) {
    throw new UserEmailConflictError();
  }

  const passwordHash = await hashPassword(data.password);

  return prisma.$transaction(async (transaction) => {
    const user = await createUserRecord(
      {
        name: data.name,
        email: data.email,
        passwordHash,
        isActive: true,
      },
      transaction,
    );

    await replaceUserRoles(
      user.id,
      roles.map((role) => role.id),
      transaction,
    );

    await recordAuditEvent(
      {
        action: "USER_CREATED",
        entityType: "User",
        entityId: user.id,
        actorId: actor.id,
        metadata: { roles: roles.map((role) => role.name).join(",") },
      },
      transaction,
    );

    return user;
  });
}

export async function updateAdminUser(
  actor: AccessActor,
  input: unknown,
): Promise<{ id: string; email: string }> {
  requirePermission(actor, PERMISSIONS.USER_MANAGE);
  const data = adminUserUpdateSchema.parse(input);
  const existing = await findAdminUserById(data.id);

  if (!existing) {
    throw new UserNotFoundError();
  }

  const roles = await resolveRoles(data.roleNames);
  const nextRoleNames = roles.map((role) => role.name);
  const emailOwner = await findUserIdByEmail(data.email);

  if (emailOwner && emailOwner.id !== data.id) {
    throw new UserEmailConflictError();
  }

  if (actor.id === data.id && !data.isActive) {
    throw new SelfDeactivationError();
  }

  const currentlyActiveSuperAdmin =
    existing.isActive && existing.roleNames.includes(ROLE_NAMES.SUPER_ADMIN);
  const willRemainActiveSuperAdmin =
    data.isActive && nextRoleNames.includes(ROLE_NAMES.SUPER_ADMIN);

  if (currentlyActiveSuperAdmin && !willRemainActiveSuperAdmin) {
    const otherSuperAdmins = await countOtherActiveSuperAdmins(data.id);

    if (otherSuperAdmins === 0) {
      throw new LastSuperAdminError();
    }
  }

  const passwordHash = data.password
    ? await hashPassword(data.password)
    : undefined;

  return prisma.$transaction(async (transaction) => {
    const user = await updateUserRecord(
      data.id,
      {
        name: data.name,
        email: data.email,
        isActive: data.isActive,
        ...(passwordHash ? { passwordHash } : {}),
      },
      transaction,
    );

    await replaceUserRoles(
      data.id,
      roles.map((role) => role.id),
      transaction,
    );

    await recordAuditEvent(
      {
        action: "USER_UPDATED",
        entityType: "User",
        entityId: user.id,
        actorId: actor.id,
        metadata: {
          isActive: user.isActive,
          roles: nextRoleNames.join(","),
        },
      },
      transaction,
    );

    const added = nextRoleNames.filter(
      (role) => !existing.roleNames.includes(role),
    );
    const removed = existing.roleNames.filter(
      (role) => !nextRoleNames.includes(role),
    );

    for (const role of added) {
      await recordAuditEvent(
        {
          action: "USER_ROLE_ASSIGNED",
          entityType: "User",
          entityId: user.id,
          actorId: actor.id,
          metadata: { role },
        },
        transaction,
      );
    }

    for (const role of removed) {
      await recordAuditEvent(
        {
          action: "USER_ROLE_REMOVED",
          entityType: "User",
          entityId: user.id,
          actorId: actor.id,
          metadata: { role },
        },
        transaction,
      );
    }

    return user;
  });
}

export async function listAdminRoles(
  actor: AccessActor,
): Promise<AdminRoleRecord[]> {
  requirePermission(actor, PERMISSIONS.ROLE_READ);
  return findAdminRoles();
}

export async function listAssignableRoles(
  actor: AccessActor,
): Promise<Array<{ name: string; description: string | null }>> {
  requirePermission(actor, PERMISSIONS.USER_MANAGE);
  const roles = await findAdminRoles();

  return roles.map((role) => ({
    name: role.name,
    description: role.description,
  }));
}

export async function listPermissionOptions(
  actor: AccessActor,
): Promise<AdminPermissionOption[]> {
  requirePermission(actor, PERMISSIONS.ROLE_READ);
  return findPermissionOptions();
}

export async function updateAdminRolePermissions(
  actor: AccessActor,
  input: unknown,
): Promise<{ roleName: string; permissionCount: number }> {
  requirePermission(actor, PERMISSIONS.ROLE_MANAGE);
  const data = rolePermissionUpdateSchema.parse(input);

  if (data.roleName === ROLE_NAMES.SUPER_ADMIN) {
    throw new RoleLockedError();
  }

  const role = await findRoleWithPermissions(data.roleName);

  if (!role) {
    throw new RoleNotFoundError();
  }

  const uniqueKeys = [...new Set(data.permissionKeys)];
  const invalid = uniqueKeys.filter(
    (key) => !(ALL_PERMISSIONS as readonly string[]).includes(key),
  );

  if (invalid.length > 0) {
    throw new InvalidPermissionError();
  }

  const permissions = await findPermissionIdsByKeys(uniqueKeys);

  if (permissions.length !== uniqueKeys.length) {
    throw new InvalidPermissionError();
  }

  await prisma.$transaction(async (transaction) => {
    await replaceRolePermissions(
      role.id,
      permissions.map((permission) => permission.id),
      transaction,
    );

    await recordAuditEvent(
      {
        action: "ROLE_UPDATED",
        entityType: "Role",
        entityId: role.id,
        actorId: actor.id,
        metadata: {
          role: role.name,
          permissionCount: permissions.length,
        },
      },
      transaction,
    );
  });

  return { roleName: role.name, permissionCount: permissions.length };
}
