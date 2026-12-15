import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  AuthenticationError,
  AuthorizationError,
} from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { authErrorResponse } from "./api-auth-errors";

describe("authErrorResponse", () => {
  it("maps unauthenticated requests to 401", async () => {
    const response = authErrorResponse(new AuthenticationError());
    const body = (await response?.json()) as {
      success: boolean;
      error: { code: string; message: string };
    };

    assert.equal(response?.status, 401);
    assert.equal(body.success, false);
    assert.equal(body.error.code, "UNAUTHENTICATED");
    assert.doesNotMatch(body.error.message, /permission|user\.manage/i);
  });

  it("maps unauthorized requests to 403 without leaking permission keys", async () => {
    const response = authErrorResponse(
      new AuthorizationError(PERMISSIONS.USER_MANAGE),
    );
    const body = (await response?.json()) as {
      success: boolean;
      error: { code: string; message: string };
    };

    assert.equal(response?.status, 403);
    assert.equal(body.error.code, "FORBIDDEN");
    assert.doesNotMatch(body.error.message, /user\.manage/);
  });

  it("returns null for unrelated errors", () => {
    assert.equal(authErrorResponse(new Error("database unavailable")), null);
  });
});
