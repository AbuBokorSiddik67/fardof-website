import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { projectCreateSchema } from "./project";

const validPayload = {
  title: "Academic Management Platform",
  slug: "academic-management-platform",
  projectType: "PERSONAL",
  summary: "A platform for managing academic department workflows.",
  overview:
    "A full-stack platform supporting course scheduling, grade submission, and role-based access.",
  features: ["Role-based access", "Grade workflow"],
  categoryIds: ["category-1"],
  technologyIds: ["technology-1"],
  isFeatured: true,
  liveDemoUrl: "https://example.com/demo",
  repositoryUrl: "https://github.com/example/repository",
};

describe("projectCreateSchema", () => {
  it("accepts a valid project payload", () => {
    const parsed = projectCreateSchema.parse(validPayload);

    assert.equal(parsed.slug, "academic-management-platform");
    assert.equal(parsed.clientDisclosureApproved, false);
    assert.deepEqual(parsed.features, ["Role-based access", "Grade workflow"]);
  });

  it("requires at least one category", () => {
    assert.equal(
      projectCreateSchema.safeParse({ ...validPayload, categoryIds: [] }).success,
      false,
    );
  });

  it("rejects unsupported project types", () => {
    assert.equal(
      projectCreateSchema.safeParse({
        ...validPayload,
        projectType: "FREELANCE",
      }).success,
      false,
    );
  });

  it("rejects unsafe external links", () => {
    assert.equal(
      projectCreateSchema.safeParse({
        ...validPayload,
        liveDemoUrl: "javascript:alert(1)",
      }).success,
      false,
    );
  });

  it("ignores client-provided lifecycle and ownership fields", () => {
    const parsed = projectCreateSchema.parse({
      ...validPayload,
      status: "PUBLISHED",
      publishedAt: "2026-01-01T00:00:00Z",
      sortOrder: 99,
    });

    assert.equal("status" in parsed, false);
    assert.equal("publishedAt" in parsed, false);
    assert.equal("sortOrder" in parsed, false);
  });
});
