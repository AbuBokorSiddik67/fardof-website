import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { firstSuperAdminSchema, signInSchema } from "./credentials";

describe("signInSchema", () => {
  it("normalizes the email while preserving the password", () => {
    const parsed = signInSchema.parse({
      email: "  Admin@Example.COM ",
      password: "  Keep Spaces  ",
    });

    assert.equal(parsed.email, "admin@example.com");
    assert.equal(parsed.password, "  Keep Spaces  ");
  });

  it("rejects invalid emails and empty passwords", () => {
    assert.equal(
      signInSchema.safeParse({ email: "not-an-email", password: "secret" })
        .success,
      false,
    );
    assert.equal(
      signInSchema.safeParse({
        email: "admin@example.com",
        password: "",
      }).success,
      false,
    );
  });

  it("bounds oversized credentials", () => {
    assert.equal(
      signInSchema.safeParse({
        email: `${"a".repeat(250)}@example.com`,
        password: "secret",
      }).success,
      false,
    );
    assert.equal(
      signInSchema.safeParse({
        email: "admin@example.com",
        password: "a".repeat(129),
      }).success,
      false,
    );
  });
});

describe("firstSuperAdminSchema", () => {
  const valid = {
    email: "  Owner@Example.com ",
    name: "  Site Owner ",
    password: "LongEnough123",
  };

  it("accepts a valid bootstrap request and normalizes text fields", () => {
    const parsed = firstSuperAdminSchema.parse(valid);

    assert.equal(parsed.email, "owner@example.com");
    assert.equal(parsed.name, "Site Owner");
    assert.equal(parsed.password, "LongEnough123");
  });

  it("enforces the privileged password policy", () => {
    assert.equal(
      firstSuperAdminSchema.safeParse({ ...valid, password: "short1A" }).success,
      false,
    );
    assert.equal(
      firstSuperAdminSchema.safeParse({
        ...valid,
        password: "alllowercase123",
      }).success,
      false,
    );
    assert.equal(
      firstSuperAdminSchema.safeParse({
        ...valid,
        password: "ALLUPPERCASE123",
      }).success,
      false,
    );
    assert.equal(
      firstSuperAdminSchema.safeParse({
        ...valid,
        password: "NoNumbersHere",
      }).success,
      false,
    );
  });
});
