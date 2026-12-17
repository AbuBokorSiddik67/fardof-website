import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  adminProjectListQuerySchema,
  categoryWriteSchema,
  projectImageCreateSchema,
  projectImageUploadSchema,
  projectStatusActionSchema,
  technologyWriteSchema,
} from "./admin-project";

describe("admin project query validation", () => {
  it("applies bounded pagination defaults", () => {
    assert.deepEqual(adminProjectListQuerySchema.parse({}), {
      page: 1,
      limit: 20,
    });
  });

  it("rejects out-of-range pagination", () => {
    assert.equal(
      adminProjectListQuerySchema.safeParse({ page: "0" }).success,
      false,
    );
    assert.equal(
      adminProjectListQuerySchema.safeParse({ limit: "500" }).success,
      false,
    );
  });

  it("accepts only approved lifecycle actions", () => {
    assert.equal(
      projectStatusActionSchema.safeParse({ id: "p1", action: "publish" })
        .success,
      true,
    );
    assert.equal(
      projectStatusActionSchema.safeParse({ id: "p1", action: "delete" })
        .success,
      false,
    );
  });
});

describe("project image validation", () => {
  it("requires descriptive alt text", () => {
    const base = {
      projectId: "p1",
      mediaAssetId: "m1",
      caption: "",
      isCover: false,
    };

    assert.equal(
      projectImageCreateSchema.safeParse({ ...base, altText: " " }).success,
      false,
    );
    assert.equal(
      projectImageCreateSchema.safeParse({
        ...base,
        altText: "Dashboard showing deployment status",
      }).success,
      true,
    );
  });

  it("validates direct upload alt text and optional caption", () => {
    assert.equal(
      projectImageUploadSchema.safeParse({
        imageAltText: " ",
        imageCaption: "",
      }).success,
      false,
    );
    const parsed = projectImageUploadSchema.parse({
      imageAltText: "Dashboard showing deployment status",
      imageCaption: "",
      imageIsCover: true,
    });

    assert.equal(parsed.imageAltText, "Dashboard showing deployment status");
    assert.equal(parsed.imageCaption, undefined);
    assert.equal(parsed.imageIsCover, true);
  });
});

describe("taxonomy validation", () => {
  it("requires URL-safe slugs", () => {
    assert.equal(
      categoryWriteSchema.safeParse({
        name: "Cloud",
        slug: "Cloud Infrastructure",
        sortOrder: "0",
      }).success,
      false,
    );
    assert.equal(
      categoryWriteSchema.safeParse({
        name: "Cloud",
        slug: "cloud-infrastructure",
        sortOrder: "0",
      }).success,
      true,
    );
  });

  it("rejects unsafe technology website URLs", () => {
    assert.equal(
      technologyWriteSchema.safeParse({
        name: "Example",
        slug: "example",
        websiteUrl: "javascript:alert(1)",
      }).success,
      false,
    );
    assert.equal(
      technologyWriteSchema.safeParse({
        name: "Example",
        slug: "example",
        websiteUrl: "https://example.com",
      }).success,
      true,
    );
  });
});
