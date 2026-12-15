import { mkdirSync } from "node:fs";

import { expect, test } from "@playwright/test";

import {
  E2E_AUTH_DIR,
  E2E_EDITOR,
  E2E_EDITOR_STATE,
  E2E_SUPER_ADMIN,
  E2E_SUPER_ADMIN_STATE,
} from "./env";

mkdirSync(E2E_AUTH_DIR, { recursive: true });

async function signInAndSaveState(
  page: import("@playwright/test").Page,
  account: { email: string; password: string },
  statePath: string,
): Promise<void> {
  await page.goto("/admin/sign-in");
  await page.getByLabel("Email address").fill(account.email);
  await page.getByLabel("Password").fill(account.password);
  await page.getByRole("button", { name: "Sign in" }).click();

  await page.waitForURL(/\/admin$/);
  await expect(
    page.getByRole("heading", { level: 1, name: /Welcome back/ }),
  ).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Admin navigation" })).toBeVisible();

  await page.context().storageState({ path: statePath });
}

test("authenticate Super Admin", async ({ page }) => {
  await signInAndSaveState(page, E2E_SUPER_ADMIN, E2E_SUPER_ADMIN_STATE);
});

test("authenticate Editor", async ({ page }) => {
  await signInAndSaveState(page, E2E_EDITOR, E2E_EDITOR_STATE);
});
