import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSIONS,
  PERMISSION_DESCRIPTIONS,
  ROLE_NAMES,
} from "./permissions";

describe("roles and permissions", () => {
  it("defines the two approved roles", () => {
    assert.deepEqual(Object.values(ROLE_NAMES).sort(), [
      "EDITOR",
      "SUPER_ADMIN",
    ]);
  });

  it("keeps permission keys unique and documented", () => {
    assert.equal(new Set(ALL_PERMISSIONS).size, ALL_PERMISSIONS.length);

    for (const permission of ALL_PERMISSIONS) {
      assert.ok(
        PERMISSION_DESCRIPTIONS[permission],
        `Missing description for ${permission}`,
      );
    }
  });

  it("grants every permission to Super Admin", () => {
    assert.deepEqual(
      [...DEFAULT_ROLE_PERMISSIONS.SUPER_ADMIN].sort(),
      [...ALL_PERMISSIONS].sort(),
    );
  });

  it("grants content work but not security administration to Editors", () => {
    const editor = new Set(DEFAULT_ROLE_PERMISSIONS.EDITOR);

    assert.ok(editor.has(PERMISSIONS.SERVICE_READ));
    assert.ok(editor.has(PERMISSIONS.SERVICE_CREATE));
    assert.ok(editor.has(PERMISSIONS.SERVICE_UPDATE));
    assert.ok(editor.has(PERMISSIONS.PORTFOLIO_READ));
    assert.ok(editor.has(PERMISSIONS.PORTFOLIO_CREATE));
    assert.ok(editor.has(PERMISSIONS.PORTFOLIO_UPDATE));
    assert.ok(editor.has(PERMISSIONS.INQUIRY_READ));
    assert.ok(editor.has(PERMISSIONS.INQUIRY_UPDATE));
    assert.ok(editor.has(PERMISSIONS.PORTFOLIO_CATEGORY_UPDATE));
    assert.ok(editor.has(PERMISSIONS.PORTFOLIO_TECHNOLOGY_UPDATE));

    assert.equal(editor.has(PERMISSIONS.USER_READ), false);
    assert.equal(editor.has(PERMISSIONS.USER_MANAGE), false);
    assert.equal(editor.has(PERMISSIONS.ROLE_READ), false);
    assert.equal(editor.has(PERMISSIONS.ROLE_MANAGE), false);
    assert.equal(editor.has(PERMISSIONS.AUDIT_READ), false);
    assert.equal(editor.has(PERMISSIONS.MEDIA_UPLOAD), false);
    assert.equal(editor.has(PERMISSIONS.MEDIA_DELETE), false);
  });

  it("separates publishing and archiving from ordinary editing", () => {
    const editor = new Set(DEFAULT_ROLE_PERMISSIONS.EDITOR);

    assert.ok(editor.has(PERMISSIONS.PORTFOLIO_UPDATE));
    assert.equal(editor.has(PERMISSIONS.PORTFOLIO_PUBLISH), false);
    assert.equal(editor.has(PERMISSIONS.PORTFOLIO_ARCHIVE), false);
    assert.equal(editor.has(PERMISSIONS.SERVICE_ARCHIVE), false);
    assert.equal(editor.has(PERMISSIONS.SERVICE_PUBLISH), false);

    assert.ok(
      DEFAULT_ROLE_PERMISSIONS.SUPER_ADMIN.includes(
        PERMISSIONS.PORTFOLIO_PUBLISH,
      ),
    );
  });
});
