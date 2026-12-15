import { z } from "zod";

import {
  ROLE_NAMES,
  type RoleName,
} from "@/modules/auth/domain/permissions";
import {
  adminEmailSchema,
  adminPasswordSchema,
} from "@/modules/auth/validation/credentials";

const roleNameSchema = z.enum([ROLE_NAMES.SUPER_ADMIN, ROLE_NAMES.EDITOR]);

export const adminUserListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const adminUserCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: adminEmailSchema,
  password: adminPasswordSchema,
  roleNames: z.array(roleNameSchema).min(1).max(2),
});

export const adminUserUpdateSchema = z.object({
  id: z.string().trim().min(1).max(64),
  name: z.string().trim().min(2).max(100),
  email: adminEmailSchema,
  password: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    adminPasswordSchema.optional(),
  ),
  isActive: z.boolean(),
  roleNames: z.array(roleNameSchema).min(1).max(2),
});

export const rolePermissionUpdateSchema = z.object({
  roleName: z.string().trim().min(1).max(64),
  permissionKeys: z.array(z.string().trim().min(1).max(80)).max(100),
});

export type AdminUserCreateInput = z.infer<typeof adminUserCreateSchema>;
export type AdminUserUpdateInput = z.infer<typeof adminUserUpdateSchema>;
export type AdminRoleName = z.infer<typeof roleNameSchema>;

export function uniqueRoleNames(roleNames: readonly string[]): RoleName[] {
  return [...new Set(roleNames)] as RoleName[];
}
