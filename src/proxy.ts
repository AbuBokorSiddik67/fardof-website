import { NextResponse, type NextRequest } from "next/server";

import {
  ADMIN_SIGN_IN_PATH,
  shouldRedirectUnauthenticatedAdmin,
} from "@/modules/auth/application/admin-route-access";

const SESSION_COOKIE_NAMES = [
  "authjs.session-token",
  "__Secure-authjs.session-token",
] as const;

/**
 * Optimistic admin-route protection. Auth.js session cookies are HTTP-only and
 * signed/encrypted; this check only looks for their presence so obvious
 * unauthenticated requests get a real redirect instead of rendering an admin
 * shell. Every protected page and mutation still performs the authoritative
 * session, role, and permission check against PostgreSQL.
 */
export function proxy(request: NextRequest) {
  const hasSessionCookie = SESSION_COOKIE_NAMES.some((name) =>
    request.cookies.has(name),
  );

  if (
    shouldRedirectUnauthenticatedAdmin({
      pathname: request.nextUrl.pathname,
      hasSessionCookie,
    })
  ) {
    return NextResponse.redirect(new URL(ADMIN_SIGN_IN_PATH, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
