"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { logServerError } from "@/lib/api/http";
import {
  formBoolean,
  formOptionalString,
  formString,
  formStringArray,
} from "@/lib/validation/form-data";
import {
  AuthenticationError,
  AuthorizationError,
} from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { requireApiPermission } from "@/modules/auth/application/current-actor";
import {
  createAdminUser,
  InvalidPermissionError,
  InvalidRoleError,
  LastSuperAdminError,
  RoleLockedError,
  RoleNotFoundError,
  SelfDeactivationError,
  updateAdminRolePermissions,
  updateAdminUser,
  UserEmailConflictError,
  UserNotFoundError,
} from "@/modules/users/application/admin-user-use-cases";
import {
  revalidateAdminUsers,
  revalidateAuditLog,
} from "@/modules/shared/application/revalidate-paths";
import {
  actionError,
  actionSuccess,
  zodFieldErrors,
  type AdminActionState,
} from "@/modules/shared/application/action-state";

function userFailure(error: unknown): AdminActionState {
  if (error instanceof z.ZodError) {
    return actionError("Please check the submitted user details.", zodFieldErrors(error));
  }

  if (error instanceof UserEmailConflictError) {
    return actionError(error.message, { email: [error.message] });
  }

  if (
    error instanceof InvalidRoleError ||
    error instanceof UserNotFoundError ||
    error instanceof LastSuperAdminError ||
    error instanceof SelfDeactivationError
  ) {
    return actionError(error.message);
  }

  if (error instanceof AuthenticationError) {
    return actionError("Your session has expired. Sign in again.");
  }

  if (error instanceof AuthorizationError) {
    return actionError("You do not have permission to perform this action.");
  }

  logServerError("admin-user", error);
  return actionError("The user operation could not be completed.");
}

function roleFailure(error: unknown): AdminActionState {
  if (error instanceof z.ZodError) {
    return actionError("Please check the selected permissions.", zodFieldErrors(error));
  }

  if (
    error instanceof RoleLockedError ||
    error instanceof RoleNotFoundError ||
    error instanceof InvalidPermissionError
  ) {
    return actionError(error.message);
  }

  if (error instanceof AuthenticationError) {
    return actionError("Your session has expired. Sign in again.");
  }

  if (error instanceof AuthorizationError) {
    return actionError("You do not have permission to perform this action.");
  }

  logServerError("admin-role", error);
  return actionError("The role could not be updated.");
}

export async function createUserAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  let user: { id: string };

  try {
    const actor = await requireApiPermission(PERMISSIONS.USER_MANAGE);
    user = await createAdminUser(actor, {
      name: formString(formData, "name"),
      email: formString(formData, "email"),
      password: formString(formData, "password"),
      roleNames: formStringArray(formData, "roleNames"),
    });
  } catch (error) {
    return userFailure(error);
  }

  revalidateAdminUsers();
  revalidateAuditLog();
  redirect(`/admin/users/${user.id}/edit`);
}

export async function updateUserAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireApiPermission(PERMISSIONS.USER_MANAGE);
    await updateAdminUser(actor, {
      id: formString(formData, "id"),
      name: formString(formData, "name"),
      email: formString(formData, "email"),
      password: formOptionalString(formData, "password"),
      isActive: formBoolean(formData, "isActive"),
      roleNames: formStringArray(formData, "roleNames"),
    });
  } catch (error) {
    return userFailure(error);
  }

  revalidateAdminUsers();
  revalidateAuditLog();
  return actionSuccess("User saved.");
}

export async function updateRolePermissionsAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireApiPermission(PERMISSIONS.ROLE_MANAGE);
    await updateAdminRolePermissions(actor, {
      roleName: formString(formData, "roleName"),
      permissionKeys: formStringArray(formData, "permissionKeys"),
    });
  } catch (error) {
    return roleFailure(error);
  }

  revalidateAdminUsers();
  revalidateAuditLog();
  return actionSuccess("Role permissions saved.");
}
