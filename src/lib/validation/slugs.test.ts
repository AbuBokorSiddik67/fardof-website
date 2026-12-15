import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { slugSchema } from "./slugs";

describe("slugSchema", () => {
  it("normalizes whitespace and capitalization", () => {
    assert.equal(slugSchema.parse("  Academic-Platform "), "academic-platform");
  });

  it("rejects spaces, underscores, and repeated hyphens", () => {
    for (const value of ["academic platform", "academic_platform", "two--hyphens", "-leading", "trailing-"]) {
      assert.equal(slugSchema.safeParse(value).success, false, value);
    }
  });

  it("rejects empty values", () => {
    assert.equal(slugSchema.safeParse("   ").success, false);
  });
});
