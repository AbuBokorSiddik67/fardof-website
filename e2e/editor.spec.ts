import { expect, test } from "@playwright/test";

test.describe.configure({ mode: "serial" });

test("Editor can use permitted content workflows but not security administration", async ({
  page,
}) => {
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { level: 1, name: /Welcome back/ }),
  ).toBeVisible();

  const nav = page.getByRole("navigation", { name: "Admin navigation" });
  await expect(nav.getByRole("link", { name: "Services" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Portfolio" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Inquiries" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Users" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Roles" })).toHaveCount(0);
  await expect(nav.getByRole("link", { name: "Audit log" })).toHaveCount(0);

  await page.goto("/admin/users");
  await expect(
    page.getByRole("heading", {
      name: "You do not have access to this section",
    }),
  ).toBeVisible();

  await page.goto("/admin/roles");
  await expect(
    page.getByRole("heading", {
      name: "You do not have access to this section",
    }),
  ).toBeVisible();

  await page.goto("/admin/audit");
  await expect(
    page.getByRole("heading", {
      name: "You do not have access to this section",
    }),
  ).toBeVisible();

  await page.goto("/admin/services");
  await expect(page.getByRole("heading", { level: 1, name: "Services" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Publish", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Unpublish", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Archive", exact: true })).toHaveCount(0);

  await page.goto("/admin/services/new");
  await page.locator("#title").fill("Editor Draft Service");
  await page.locator("#slug").fill("editor-draft-service");
  await page.locator("#summary").fill("A draft service created by the Editor role test.");
  await page
    .locator("#description")
    .fill("Editors may create and edit content, but they cannot publish or archive it.");
  await page.getByRole("button", { name: "Create draft service" }).click();

  await page.waitForURL(/\/admin\/services\/[^/]+\/edit$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Editor Draft Service" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Publish", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Archive", exact: true })).toHaveCount(0);

  await page.goto("/admin/inquiries");
  await expect(
    page.getByRole("heading", { level: 1, name: "Inquiries" }),
  ).toBeVisible();
});

test("Editor cannot publish a portfolio project from the edit screen", async ({
  page,
}) => {
  await page.goto("/admin/portfolio?q=Academic+Management+Platform");
  await page.getByRole("link", { name: "Edit", exact: true }).click();
  await page.waitForURL(/\/admin\/portfolio\/[^/]+\/edit$/);

  await expect(page.getByRole("button", { name: "Publish", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Unpublish", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Archive", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Unfeature", exact: true })).toBeVisible();
});
