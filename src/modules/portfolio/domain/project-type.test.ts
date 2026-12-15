import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { PROJECT_TYPES, projectTypeLabel } from "./project-type";

describe("project types", () => {
  it("contains the four approved project types", () => {
    assert.deepEqual(PROJECT_TYPES, ["CLIENT", "INTERNAL", "PERSONAL", "CONCEPT"]);
  });

  it("labels non-client work clearly", () => {
    assert.equal(projectTypeLabel("PERSONAL"), "Personal Project");
    assert.equal(projectTypeLabel("INTERNAL"), "Internal Project");
    assert.equal(projectTypeLabel("CONCEPT"), "Concept Project");
    assert.equal(projectTypeLabel("CLIENT"), "Client Project");
  });
});
