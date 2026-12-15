import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { shouldRedirectUnauthenticatedAdmin } from "./admin-route-access";

describe("shouldRedirectUnauthenticatedAdmin", () => {
  it("redirects unauthenticated requests to admin pages", () => {
    assert.equal(
      shouldRedirectUnauthenticatedAdmin({
        pathname: "/admin",
        hasSessionCookie: false,
      }),
      true,
    );
    assert.equal(
      shouldRedirectUnauthenticatedAdmin({
        pathname: "/admin/portfolio",
        hasSessionCookie: false,
      }),
      true,
    );
  });

  it("allows unauthenticated requests to the sign-in page", () => {
    assert.equal(
      shouldRedirectUnauthenticatedAdmin({
        pathname: "/admin/sign-in",
        hasSessionCookie: false,
      }),
      false,
    );
    assert.equal(
      shouldRedirectUnauthenticatedAdmin({
        pathname: "/admin/sign-in/help",
        hasSessionCookie: false,
      }),
      false,
    );
  });

  it("allows requests that carry a session cookie to reach the page guard", () => {
    assert.equal(
      shouldRedirectUnauthenticatedAdmin({
        pathname: "/admin",
        hasSessionCookie: true,
      }),
      false,
    );
  });

  it("ignores non-admin paths", () => {
    assert.equal(
      shouldRedirectUnauthenticatedAdmin({
        pathname: "/portfolio",
        hasSessionCookie: false,
      }),
      false,
    );
    assert.equal(
      shouldRedirectUnauthenticatedAdmin({
        pathname: "/administrator",
        hasSessionCookie: false,
      }),
      false,
    );
  });
});
