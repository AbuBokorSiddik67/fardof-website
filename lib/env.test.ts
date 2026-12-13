import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseServerEnv } from "./env";

describe("parseServerEnv", () => {
  const validEnv = {
    NODE_ENV: "development",
    APP_URL: "http://localhost:3000",
    DATABASE_URL: "postgresql://user:pass@localhost:5432/company_site?schema=public",
    AUTH_SECRET: "a-sufficiently-long-development-secret",
  };

  it("parses valid server environment variables", () => {
    const parsed = parseServerEnv(validEnv);
    assert.equal(parsed.NODE_ENV, "development");
    assert.equal(parsed.APP_URL, "http://localhost:3000");
    assert.equal(parsed.DATABASE_URL, validEnv.DATABASE_URL);
    assert.equal(parsed.AUTH_SECRET, validEnv.AUTH_SECRET);
  });

  it("defaults NODE_ENV to development when omitted", () => {
    const parsed = parseServerEnv({
      APP_URL: validEnv.APP_URL,
      DATABASE_URL: validEnv.DATABASE_URL,
      AUTH_SECRET: validEnv.AUTH_SECRET,
    });
    assert.equal(parsed.NODE_ENV, "development");
  });

  it("rejects missing or non-PostgreSQL DATABASE_URL", () => {
    assert.throws(
      () =>
        parseServerEnv({
          ...validEnv,
          DATABASE_URL: "mysql://user:pass@localhost:3306/db",
        }),
      /DATABASE_URL/,
    );
  });

  it("rejects short AUTH_SECRET", () => {
    assert.throws(
      () =>
        parseServerEnv({
          ...validEnv,
          AUTH_SECRET: "too-short",
        }),
      /AUTH_SECRET/,
    );
  });

  it("rejects placeholder AUTH_SECRET in production without leaking secret values", () => {
    assert.throws(
      () =>
        parseServerEnv({
          ...validEnv,
          NODE_ENV: "production",
          AUTH_SECRET: "replace-with-a-long-random-secret",
        }),
      (error: unknown) => {
        assert.ok(error instanceof Error);
        assert.match(error.message, /AUTH_SECRET/);
        assert.doesNotMatch(error.message, /replace-with-a-long-random-secret/);
        return true;
      },
    );
  });
});
