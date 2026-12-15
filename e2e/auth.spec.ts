import { expect, test } from "@playwright/test";

test("anonymous visitors are redirected away from every admin route", async ({
  page,
}) => {
  for (const path of [
    "/admin",
    "/admin/services",
    "/admin/portfolio",
    "/admin/inquiries",
    "/admin/users",
    "/admin/roles",
    "/admin/audit",
  ]) {
    await page.goto(path);
    await page.waitForURL(/\/admin\/sign-in$/);
    await expect(
      page.getByRole("heading", { name: "Admin sign in" }),
    ).toBeVisible();
  }
});

test("invalid credentials receive a generic failure message", async ({
  page,
}) => {
  await page.goto("/admin/sign-in");

  await page.getByLabel("Email address").fill("unknown-admin@example.com");
  await page.getByLabel("Password").fill("WrongPassword123!");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.locator("#sign-in-error")).toContainText(
    "Invalid email or password.",
  );
  await expect(page).toHaveURL(/\/admin\/sign-in$/);
});

test("public registration is not offered", async ({ page }) => {
  await page.goto("/admin/sign-in");

  await expect(
    page.getByText("Public registration is not available."),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /sign up|register/i }),
  ).toHaveCount(0);
});
