import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  DUMMY_PASSWORD_HASH,
  hashPassword,
  verifyPassword,
} from "./password";

describe("password hashing", () => {
  it("hashes with Argon2id and verifies the correct password", async () => {
    const hash = await hashPassword("CorrectHorseBattery9");

    assert.match(hash, /^\$argon2id\$/);
    assert.equal(await verifyPassword(hash, "CorrectHorseBattery9"), true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword("CorrectHorseBattery9");

    assert.equal(await verifyPassword(hash, "WrongPassword9"), false);
  });

  it("uses a unique salt for each hash", async () => {
    const first = await hashPassword("CorrectHorseBattery9");
    const second = await hashPassword("CorrectHorseBattery9");

    assert.notEqual(first, second);
  });

  it("fails closed for empty and malformed hashes", async () => {
    assert.equal(await verifyPassword("", "anything"), false);
    assert.equal(await verifyPassword("not-a-valid-hash", "anything"), false);
  });

  it("ships a valid dummy hash for unknown-email timing equalization", async () => {
    assert.match(DUMMY_PASSWORD_HASH, /^\$argon2id\$/);
    assert.equal(
      await verifyPassword(DUMMY_PASSWORD_HASH, "dummy-password-for-timing-only"),
      true,
    );
  });
});
