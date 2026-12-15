import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  adminUserCreateSchema,
  adminUserUpdateSchema,
  rolePermissionUpdateSchema,
  uniqueRoleNames,
} from "./admin-user";

const validUser = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  password: "CorrectHorse123",
  roleNames: ["EDITOR"],
};

describe("admin user validation", () => {
  it("accepts a valid new admin user", () => {
    assert.equal(adminUserCreateSchema.safeParse(validUser).success, true);
  });

  it("enforces the password policy for new accounts", () => {
    assert.equal(
      adminUserCreateSchema.safeParse({ ...validUser, password: "short" })
        .success,
      false,
    );
    assert.equal(
      adminUserCreateSchema.safeParse({
        ...validUser,
        password: "alllowercase123",
      }).success,
      false,
    );
  });

  it("requires at least one approved role", () => {
    assert.equal(
      adminUserCreateSchema.safeParse({ ...validUser, roleNames: [] }).success,
      false,
    );
    assert.equal(
      adminUserCreateSchema.safeParse({
        ...validUser,
        roleNames: ["SUPER_ADMIN", "EDITOR"],
      }).success,
      true,
    );
  });

  it("allows an unchanged password on update", () => {
    const result = adminUserUpdateSchema.safeParse({
      id: "user_1",
      name: "Ada Lovelace",
      email: "ada@example.com",
      password: "",
      isActive: true,
      roleNames: ["EDITOR"],
    });

    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.password, undefined);
    }
  });

  it("deduplicates role names", () => {
    assert.deepEqual(uniqueRoleNames(["EDITOR", "EDITOR", "SUPER_ADMIN"]), [
      "EDITOR",
      "SUPER_ADMIN",
    ]);
  });
});

describe("role permission validation", () => {
  it("accepts unique permission keys", () => {
    assert.equal(
      rolePermissionUpdateSchema.safeParse({
        roleName: "EDITOR",
        permissionKeys: ["service.read", "portfolio.read"],
      }).success,
      true,
    );
  });

  it("rejects an empty role name", () => {
    assert.equal(
      rolePermissionUpdateSchema.safeParse({
        roleName: "",
        permissionKeys: ["service.read"],
      }).success,
      false,
    );
  });
});
