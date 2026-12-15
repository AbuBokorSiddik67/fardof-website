import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { projectPublishBlockers } from "./admin-project";

const completeProject = {
  title: "Academic Management Platform",
  slug: "academic-management-platform",
  projectType: "PERSONAL",
  summary: "A full-stack platform for academic workflows.",
  overview:
    "A modular Next.js application with role-aware workflows and audited actions.",
  categoryCount: 1,
  images: [
    {
      isCover: true,
      altText: "Dashboard showing schedule conflicts and grade status",
    },
  ],
};

describe("projectPublishBlockers", () => {
  it("returns no blockers for a complete project", () => {
    assert.deepEqual(projectPublishBlockers(completeProject), []);
  });

  it("requires a title, slug, summary, overview, and category", () => {
    const blockers = projectPublishBlockers({
      ...completeProject,
      title: " ",
      slug: "",
      summary: "short",
      overview: "too short",
      categoryCount: 0,
    });

    assert.ok(blockers.some((blocker) => blocker.includes("title")));
    assert.ok(blockers.some((blocker) => blocker.includes("slug")));
    assert.ok(blockers.some((blocker) => blocker.includes("summary")));
    assert.ok(blockers.some((blocker) => blocker.includes("overview")));
    assert.ok(blockers.some((blocker) => blocker.includes("category")));
  });

  it("requires exactly one cover image with descriptive alt text", () => {
    assert.ok(
      projectPublishBlockers({ ...completeProject, images: [] }).some(
        (blocker) => blocker.includes("cover image"),
      ),
    );

    assert.ok(
      projectPublishBlockers({
        ...completeProject,
        images: [
          { isCover: true, altText: "First cover" },
          { isCover: true, altText: "Second cover" },
        ],
      }).some((blocker) => blocker.includes("Only one image")),
    );

    assert.ok(
      projectPublishBlockers({
        ...completeProject,
        images: [{ isCover: true, altText: "   " }],
      }).some((blocker) => blocker.includes("alt text")),
    );
  });

  it("rejects an invalid project type", () => {
    assert.ok(
      projectPublishBlockers({
        ...completeProject,
        projectType: "UNKNOWN",
      }).some((blocker) => blocker.includes("project type")),
    );
  });
});
