import type { Prisma } from "@generated/prisma/client";
import { prisma } from "@/lib/db";
import type {
  AdminPermissionOption,
  AdminRoleRecord,
  AdminUserListResult,
  AdminUserRecord,
  RoleWithPermissions,
  UserTransactionClient,
} from "@/modules/users/domain/admin-user";

const userListSelect = {
  id: true,
  name: true,
  email: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  roles: { select: { role: { select: { name: true } } } },
} as const;

export interface AdminUserListFilters {
  query?: string;
  page: number;
  limit: number;
}

export async function findAdminUsers(
  filters: AdminUserListFilters,
): Promise<AdminUserListResult> {
  const where: Prisma.UserWhereInput = filters.query
    ? {
        OR: [
          { name: { contains: filters.query, mode: "insensitive" } },
          { email: { contains: filters.query, mode: "insensitive" } },
        ],
      }
    : {};

  const [rows, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: userListSelect,
      orderBy: [{ createdAt: "asc" }],
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      isActive: row.isActive,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      roles: row.roles.map((role) => role.role.name),
    })),
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages: total === 0 ? 0 : Math.ceil(total / filters.limit),
  };
}

export async function findAdminUserById(
  id: string,
): Promise<AdminUserRecord | null> {
  const row = await prisma.user.findUnique({
    where: { id },
    select: {
      ...userListSelect,
      passwordHash: true,
    },
  });

  if (!row) return null;

  const roleNames = row.roles.map((role) => role.role.name);

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    isActive: row.isActive,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    roles: roleNames,
    roleNames,
    hasPassword: Boolean(row.passwordHash),
  };
}

export async function findUserIdByEmail(
  email: string,
): Promise<{ id: string } | null> {
  return prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
}

export async function findRoleIdsByNames(
  names: string[],
  db: UserTransactionClient = prisma,
): Promise<Array<{ id: string; name: string }>> {
  return db.role.findMany({
    where: { name: { in: names } },
    select: { id: true, name: true },
  });
}

export async function createUserRecord(
  data: {
    name: string;
    email: string;
    passwordHash: string;
    isActive: boolean;
  },
  db: UserTransactionClient = prisma,
): Promise<{ id: string; email: string }> {
  return db.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      isActive: data.isActive,
    },
    select: { id: true, email: true },
  });
}

export async function updateUserRecord(
  id: string,
  data: {
    name: string;
    email: string;
    isActive: boolean;
    passwordHash?: string;
  },
  db: UserTransactionClient = prisma,
): Promise<{ id: string; email: string; isActive: boolean }> {
  return db.user.update({
    where: { id },
    data,
    select: { id: true, email: true, isActive: true },
  });
}

export async function replaceUserRoles(
  userId: string,
  roleIds: string[],
  db: UserTransactionClient = prisma,
): Promise<void> {
  await db.userRole.deleteMany({ where: { userId } });
  await db.userRole.createMany({
    data: roleIds.map((roleId) => ({ userId, roleId })),
    skipDuplicates: true,
  });
}

export async function countOtherActiveSuperAdmins(
  userId: string,
): Promise<number> {
  return prisma.user.count({
    where: {
      id: { not: userId },
      isActive: true,
      roles: { some: { role: { name: "SUPER_ADMIN" } } },
    },
  });
}

export async function findAdminRoles(): Promise<AdminRoleRecord[]> {
  const rows = await prisma.role.findMany({
    select: {
      id: true,
      name: true,
      description: true,
      permissions: { select: { permission: { select: { key: true } } } },
      _count: { select: { users: true } },
    },
    orderBy: { name: "asc" },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    userCount: row._count.users,
    permissionKeys: row.permissions
      .map((item) => item.permission.key)
      .sort(),
  }));
}

export async function findRoleWithPermissions(
  name: string,
): Promise<RoleWithPermissions | null> {
  const role = await prisma.role.findUnique({
    where: { name },
    select: {
      id: true,
      name: true,
      description: true,
      permissions: { select: { permission: { select: { key: true } } } },
    },
  });

  if (!role) return null;

  return {
    id: role.id,
    name: role.name,
    description: role.description,
    permissionKeys: role.permissions
      .map((item) => item.permission.key)
      .sort(),
  };
}

export async function findPermissionOptions(): Promise<AdminPermissionOption[]> {
  return prisma.permission.findMany({
    select: { key: true, description: true },
    orderBy: { key: "asc" },
  });
}

export async function findPermissionIdsByKeys(
  keys: string[],
  db: UserTransactionClient = prisma,
): Promise<Array<{ id: string; key: string }>> {
  return db.permission.findMany({
    where: { key: { in: keys } },
    select: { id: true, key: true },
  });
}

export async function replaceRolePermissions(
  roleId: string,
  permissionIds: string[],
  db: UserTransactionClient = prisma,
): Promise<void> {
  await db.rolePermission.deleteMany({
    where: {
      roleId,
      permissionId: { notIn: permissionIds },
    },
  });

  await db.rolePermission.createMany({
    data: permissionIds.map((permissionId) => ({ roleId, permissionId })),
    skipDuplicates: true,
  });
}
