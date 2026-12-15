import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import { checkRateLimit, resetRateLimits } from "./rate-limit";

const options = { limit: 2, windowMs: 60_000 };

describe("checkRateLimit", () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it("allows requests up to the limit and blocks the next one", () => {
    const first = checkRateLimit("client-a", { ...options, now: 1_000 });
    const second = checkRateLimit("client-a", { ...options, now: 1_010 });
    const third = checkRateLimit("client-a", { ...options, now: 1_020 });

    assert.equal(first.allowed, true);
    assert.equal(first.remaining, 1);
    assert.equal(second.allowed, true);
    assert.equal(second.remaining, 0);
    assert.equal(third.allowed, false);
    assert.equal(third.remaining, 0);
    assert.equal(third.retryAfterSeconds, 60);
  });

  it("tracks each key independently", () => {
    checkRateLimit("client-a", { ...options, now: 1_000 });
    checkRateLimit("client-a", { ...options, now: 1_000 });

    const otherClient = checkRateLimit("client-b", { ...options, now: 1_000 });

    assert.equal(otherClient.allowed, true);
  });

  it("resets the window after it expires", () => {
    checkRateLimit("client-a", { ...options, now: 1_000 });
    checkRateLimit("client-a", { ...options, now: 1_000 });

    const afterWindow = checkRateLimit("client-a", {
      ...options,
      now: 61_000,
    });

    assert.equal(afterWindow.allowed, true);
    assert.equal(afterWindow.remaining, 1);
  });
});
