import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { publicMediaPath } from "./public-url";

describe("publicMediaPath", () => {
  it("maps safe object keys to same-origin media paths", () => {
    assert.equal(
      publicMediaPath("projects/2026/cover.webp"),
      "/media/projects/2026/cover.webp",
    );
  });

  it("rejects unsafe keys instead of exposing arbitrary URLs", () => {
    assert.equal(publicMediaPath("../secret.webp"), null);
    assert.equal(publicMediaPath("/etc/passwd"), null);
    assert.equal(publicMediaPath("https://evil.example/image.png"), null);
  });
});
