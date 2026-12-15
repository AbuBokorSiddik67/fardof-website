export const ADMIN_SIGN_IN_PATH = "/admin/sign-in";

interface AdminRouteAccessInput {
  pathname: string;
  hasSessionCookie: boolean;
}

/**
 * Optimistic route check used by Proxy. It never replaces the server-side
 * session and permission checks in the protected admin layout/pages; it only
 * avoids rendering the admin shell for requests that have no session cookie.
 */
export function shouldRedirectUnauthenticatedAdmin({
  pathname,
  hasSessionCookie,
}: AdminRouteAccessInput): boolean {
  const isAdminPath =
    pathname === "/admin" || pathname.startsWith("/admin/");

  if (!isAdminPath) {
    return false;
  }

  if (
    pathname === ADMIN_SIGN_IN_PATH ||
    pathname.startsWith(`${ADMIN_SIGN_IN_PATH}/`)
  ) {
    return false;
  }

  return !hasSessionCookie;
}
