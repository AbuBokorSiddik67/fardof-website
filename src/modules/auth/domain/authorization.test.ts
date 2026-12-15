import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  AuthenticationError,
  AuthorizationError,
  authorizeActor,
  hasPermission,
  requireAuthenticatedActor,
  requirePermission,
  type AccessActor,
} from "./authorization";
import { PERMISSIONS } from "./permissions";

const editor: AccessActor = {
  id: "user-1",
  name: "Editor Person",
  email: "editor@example.com",
  isActive: true,
  roles: ["EDITOR"],
  permissions: [PERMISSIONS.PORTFOLIO_READ, PERMISSIONS.PORTFOLIO_UPDATE],
};

const superAdmin: AccessActor = {
  id: "user-2",
  isActive: true,
  roles: ["SUPER_ADMIN"],
  permissions: Object.values(PERMISSIONS),
};

describe("authorization", () => {
  it("allows an active actor with the required permission", () => {
    assert.equal(hasPermission(editor, PERMISSIONS.PORTFOLIO_READ), true);
    assert.doesNotThrow(() =>
      requirePermission(editor, PERMISSIONS.PORTFOLIO_UPDATE),
    );
  });

  it("denies permissions the actor does not have", () => {
    assert.equal(hasPermission(editor, PERMISSIONS.PORTFOLIO_PUBLISH), false);
    assert.throws(
      () => requirePermission(editor, PERMISSIONS.PORTFOLIO_PUBLISH),
      AuthorizationError,
    );
  });

  it("denies all permissions for an inactive actor", () => {
    const inactive = { ...editor, isActive: false };

    assert.equal(hasPermission(inactive, PERMISSIONS.PORTFOLIO_READ), false);
  });

  it("treats a missing actor as unauthenticated", () => {
    assert.throws(
      () => requireAuthenticatedActor(null),
      AuthenticationError,
    );
  });

  it("treats inactive and roleless actors as unauthenticated", () => {
    assert.throws(
      () => requireAuthenticatedActor({ ...editor, isActive: false }),
      AuthenticationError,
    );
    assert.throws(
      () => requireAuthenticatedActor({ ...editor, roles: [] }),
      AuthenticationError,
    );
  });

  it("checks authentication before permission for anonymous callers", () => {
    assert.throws(
      () => authorizeActor(null, PERMISSIONS.USER_MANAGE),
      (error: unknown) => {
        assert.ok(error instanceof AuthenticationError);
        assert.ok(!(error instanceof AuthorizationError));
        return true;
      },
    );
  });

  it("allows an authorized actor and returns the verified identity", () => {
    assert.equal(
      authorizeActor(editor, PERMISSIONS.PORTFOLIO_UPDATE).id,
      editor.id,
    );
    assert.equal(
      authorizeActor(superAdmin, PERMISSIONS.USER_MANAGE).id,
      superAdmin.id,
    );
  });

  it("rejects an authenticated actor without the required permission", () => {
    assert.throws(
      () => authorizeActor(editor, PERMISSIONS.PORTFOLIO_PUBLISH),
      AuthorizationError,
    );
  });

  it("does not expose the permission key in the client-facing message", () => {
    const error = new AuthorizationError(PERMISSIONS.USER_MANAGE);

    assert.equal(error.permission, PERMISSIONS.USER_MANAGE);
    assert.doesNotMatch(error.message, /user\.manage/);
  });
});
