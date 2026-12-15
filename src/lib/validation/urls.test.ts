import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isSafeExternalUrl, optionalSafeExternalUrlSchema } from "./urls";

describe("isSafeExternalUrl", () => {
  it("allows https URLs", () => {
    assert.equal(isSafeExternalUrl("https://example.com/project"), true);
  });

  it("allows http only for local development hosts", () => {
    assert.equal(isSafeExternalUrl("http://localhost:3000/demo"), true);
    assert.equal(isSafeExternalUrl("http://127.0.0.1:3000/demo"), true);
    assert.equal(isSafeExternalUrl("http://example.com/demo"), false);
  });

  it("rejects unsafe protocols and credentials", () => {
    assert.equal(isSafeExternalUrl("javascript:alert(1)"), false);
    assert.equal(isSafeExternalUrl("data:text/html,hello"), false);
    assert.equal(isSafeExternalUrl("https://user:pass@example.com"), false);
    assert.equal(isSafeExternalUrl("not a url"), false);
  });
});

describe("optionalSafeExternalUrlSchema", () => {
  it("treats empty strings as omitted", () => {
    assert.equal(optionalSafeExternalUrlSchema.parse(""), undefined);
  });

  it("rejects unsafe URLs", () => {
    assert.equal(
      optionalSafeExternalUrlSchema.safeParse("http://example.com").success,
      false,
    );
  });
});
