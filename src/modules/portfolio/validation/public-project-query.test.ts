import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { publicProjectListQuerySchema } from "./public-project-query";

describe("publicProjectListQuerySchema", () => {
  it("applies bounded defaults", () => {
    assert.deepEqual(publicProjectListQuerySchema.parse({}), {
      page: 1,
      limit: 12,
    });
  });

  it("accepts category, pagination, and featured filters", () => {
    const parsed = publicProjectListQuerySchema.parse({
      category: "Software-Engineering",
      page: "2",
      limit: "24",
      featured: "true",
    });

    assert.equal(parsed.category, "software-engineering");
    assert.equal(parsed.page, 2);
    assert.equal(parsed.limit, 24);
    assert.equal(parsed.featured, true);
  });

  it("rejects limits above the public maximum", () => {
    assert.equal(
      publicProjectListQuerySchema.safeParse({ limit: "1000" }).success,
      false,
    );
  });

  it("rejects invalid pages and featured values", () => {
    assert.equal(
      publicProjectListQuerySchema.safeParse({ page: "0" }).success,
      false,
    );
    assert.equal(
      publicProjectListQuerySchema.safeParse({ featured: "yes" }).success,
      false,
    );
  });
});
