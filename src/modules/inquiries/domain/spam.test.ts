import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isHoneypotTriggered } from "./spam";

describe("isHoneypotTriggered", () => {
  it("ignores empty and missing honeypot values", () => {
    assert.equal(isHoneypotTriggered({ name: "Person" }), false);
    assert.equal(isHoneypotTriggered({ website: "" }), false);
    assert.equal(isHoneypotTriggered({ website: "   " }), false);
    assert.equal(isHoneypotTriggered({ website: null }), false);
  });

  it("flags filled or unexpected honeypot values", () => {
    assert.equal(isHoneypotTriggered({ website: "https://spam.example" }), true);
    assert.equal(isHoneypotTriggered({ website: ["spam"] }), true);
  });

  it("does not treat non-object payloads as honeypot hits", () => {
    assert.equal(isHoneypotTriggered(null), false);
    assert.equal(isHoneypotTriggered("website"), false);
    assert.equal(isHoneypotTriggered(["website"]), false);
  });
});
