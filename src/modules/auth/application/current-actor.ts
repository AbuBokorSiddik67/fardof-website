// This module is server-only. Import it from Server Components, Server
// Actions, or Route Handlers, never from a Client Component.

import { cache } from "react";
import { forbidden, redirect } from "next/navigation";

import { auth } from "@/modules/auth/auth";
import {
  authorizeActor,
  hasPermission,
  type AccessActor,
} from "@/modules/auth/domain/authorization";
import type { PermissionKey } from "@/modules/auth/domain/permissions";
import { findAccessActorByUserId } from "@/modules/auth/infrastructure/access-repository";

/**
 * Data Access Layer entry point for the current admin. The session token only
 * identifies the user; roles and permissions are read from PostgreSQL on every
 * request. React cache deduplicates the lookup within a single render pass.
 */
export const getCurrentActor = cache(
  async (): Promise<AccessActor | null> => {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return null;
    }

    return findAccessActorByUserId(userId);
  },
);

/**
 * Page/layout guard. Redirects to the sign-in page when there is no active
 * admin session. Call this in every protected page as well as the layout,
 * because layouts are not re-rendered on every client-side navigation.
 */
export async function requireAdminActor(): Promise<AccessActor> {
  const actor = await getCurrentActor();

  if (!actor || !actor.isActive || actor.roles.length === 0) {
    redirect("/admin/sign-in");
  }

  return actor;
}

/**
 * Page guard for permission-specific admin screens. Authentication failure
 * redirects to sign-in; an authenticated actor without the required permission
 * receives the admin 403 UI. Permission checks are repeated on every page and
 * every mutation, never only in navigation.
 */
export async function requireAdminPagePermission(
  permission: PermissionKey,
): Promise<AccessActor> {
  const actor = await requireAdminActor();

  if (!hasPermission(actor, permission)) {
    forbidden();
  }

  return actor;
}

/**
 * Server Action / Route Handler guard. Throws typed errors that transport
 * adapters can map to 401/403 responses without exposing internal details.
 */
export async function requireApiPermission(
  permission: PermissionKey,
): Promise<AccessActor> {
  const actor = await getCurrentActor();
  return authorizeActor(actor, permission);
}
