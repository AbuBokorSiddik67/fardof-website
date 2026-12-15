import type { Prisma } from "@generated/prisma/client";

export interface AdminUserListItem {
  id: string;
  name: string | null;
  email: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  roles: string[];
}

export interface AdminUserRecord extends AdminUserListItem {
  roleNames: string[];
  hasPassword: boolean;
}

export interface AdminUserListResult {
  items: AdminUserListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminRoleRecord {
  id: string;
  name: string;
  description: string | null;
  userCount: number;
  permissionKeys: string[];
}

export interface AdminPermissionOption {
  key: string;
  description: string | null;
}

export interface RoleWithPermissions {
  id: string;
  name: string;
  description: string | null;
  permissionKeys: string[];
}

export type UserTransactionClient = Prisma.TransactionClient;
