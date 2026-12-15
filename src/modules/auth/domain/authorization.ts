import type { PermissionKey } from "./permissions";

export interface AccessActor {
  id: string;
  name?: string | null;
  email?: string;
  isActive: boolean;
  roles: readonly string[];
  permissions: readonly string[];
}

export class AuthenticationError extends Error {
  constructor() {
    super("You must sign in to continue.");
    this.name = "AuthenticationError";
  }
}

export class AuthorizationError extends Error {
  readonly permission: PermissionKey;

  constructor(permission: PermissionKey) {
    super("You do not have permission to perform this action.");
    this.name = "AuthorizationError";
    this.permission = permission;
  }
}

export function hasPermission(
  actor: AccessActor,
  permission: PermissionKey,
): boolean {
  return actor.isActive && actor.permissions.includes(permission);
}

export function requirePermission(
  actor: AccessActor,
  permission: PermissionKey,
): void {
  if (!hasPermission(actor, permission)) {
    throw new AuthorizationError(permission);
  }
}

/**
 * Requires an active actor with at least one assigned admin role. This is the
 * authentication boundary for admin pages and mutations; it runs before any
 * permission check so an unauthenticated caller always receives an
 * authentication failure rather than a permission hint.
 */
export function requireAuthenticatedActor(
  actor: AccessActor | null,
): AccessActor {
  if (!actor || !actor.isActive || actor.roles.length === 0) {
    throw new AuthenticationError();
  }

  return actor;
}

/**
 * Combine authentication and authorization in the correct order. Used by
 * server actions and Route Handlers before touching protected data.
 */
export function authorizeActor(
  actor: AccessActor | null,
  permission: PermissionKey,
): AccessActor {
  const authenticated = requireAuthenticatedActor(actor);
  requirePermission(authenticated, permission);
  return authenticated;
}
