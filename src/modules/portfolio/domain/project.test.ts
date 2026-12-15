import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isPublicProject } from "./project";

const now = new Date("2026-01-01T00:00:00.000Z");

describe("isPublicProject", () => {
  it("allows published projects with a past publication date", () => {
    assert.equal(
      isPublicProject(
        { status: "PUBLISHED", publishedAt: new Date("2025-12-01T00:00:00Z") },
        now,
      ),
      true,
    );
  });

  it("rejects drafts, archived projects, and missing publication dates", () => {
    assert.equal(
      isPublicProject({ status: "DRAFT", publishedAt: now }, now),
      false,
    );
    assert.equal(
      isPublicProject({ status: "ARCHIVED", publishedAt: now }, now),
      false,
    );
    assert.equal(
      isPublicProject({ status: "PUBLISHED", publishedAt: null }, now),
      false,
    );
  });

  it("rejects future publication dates", () => {
    assert.equal(
      isPublicProject(
        { status: "PUBLISHED", publishedAt: new Date("2026-02-01T00:00:00Z") },
        now,
      ),
      false,
    );
  });
});
