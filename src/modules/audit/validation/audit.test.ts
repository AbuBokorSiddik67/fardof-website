import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { auditEventInputSchema } from "./audit";

describe("auditEventInputSchema", () => {
  it("accepts a safe audit event", () => {
    const parsed = auditEventInputSchema.parse({
      action: "PROJECT_PUBLISHED",
      entityType: "Project",
      entityId: "project-1",
      actorId: "user-1",
      metadata: { from: "DRAFT", to: "PUBLISHED" },
    });

    assert.equal(parsed.action, "PROJECT_PUBLISHED");
    assert.equal(parsed.entityType, "Project");
  });

  it("rejects unknown audit actions and entity types", () => {
    assert.equal(
      auditEventInputSchema.safeParse({
        action: "PROJECT_EXPORTED",
        entityType: "Project",
      }).success,
      false,
    );
    assert.equal(
      auditEventInputSchema.safeParse({
        action: "PROJECT_UPDATED",
        entityType: "Invoice",
      }).success,
      false,
    );
  });

  it("rejects sensitive metadata keys", () => {
    for (const key of ["password", "accessToken", "session_id", "authorization"]) {
      assert.equal(
        auditEventInputSchema.safeParse({
          action: "USER_UPDATED",
          entityType: "User",
          metadata: { [key]: "must-not-be-stored" },
        }).success,
        false,
        key,
      );
    }
  });

  it("rejects nested or non-scalar metadata values", () => {
    assert.equal(
      auditEventInputSchema.safeParse({
        action: "PROJECT_UPDATED",
        entityType: "Project",
        metadata: { before: { status: "DRAFT" } },
      }).success,
      false,
    );
  });
});
