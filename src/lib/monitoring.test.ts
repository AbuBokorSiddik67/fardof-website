import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildErrorEvent } from "./monitoring";

describe("server error monitoring", () => {
  it("builds a structured event without request headers or bodies", () => {
    const error = Object.assign(new Error("Database connection failed"), {
      digest: "abc123",
    });

    const event = buildErrorEvent(error, {
      scope: "request",
      path: "/api/v1/inquiries",
      method: "POST",
      routePath: "/api/v1/inquiries/route",
      routeType: "route",
    });

    assert.equal(event.level, "error");
    assert.equal(event.name, "Error");
    assert.equal(event.message, "Database connection failed");
    assert.equal(event.digest, "abc123");
    assert.equal(event.path, "/api/v1/inquiries");
    assert.equal(event.method, "POST");
    assert.equal(event.routeType, "route");
    assert.ok(!("headers" in event));
    assert.ok(!("body" in event));
  });

  it("redacts database URLs and credential-like values", () => {
    const event = buildErrorEvent(
      new Error(
        "connect postgresql://admin:supersecret@db.example.com:5432/app?password=hunter2 failed",
      ),
      { scope: "test" },
    );

    assert.doesNotMatch(event.message, /supersecret/);
    assert.doesNotMatch(event.message, /hunter2/);
    assert.match(event.message, /redacted/);
  });

  it("handles non-Error thrown values safely", () => {
    const event = buildErrorEvent("boom", { scope: "test" });

    assert.equal(event.name, "UnknownError");
    assert.equal(event.message, "An unknown server error occurred.");
    assert.equal(event.scope, "test");
  });

  it("bounds very long messages", () => {
    const event = buildErrorEvent(new Error("x".repeat(10_000)), {
      scope: "test",
    });

    assert.equal(event.message.length, 1_000);
  });
});
