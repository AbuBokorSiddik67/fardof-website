import { expect, test } from "@playwright/test";

const PUBLIC_ROUTES = [
  "/",
  "/about",
  "/services",
  "/services/software-engineering",
  "/portfolio",
  "/portfolio/academic-management-platform",
  "/contact",
] as const;

test.describe("responsive layout", () => {
  for (const width of [360, 768, 1280]) {
    test(`public routes do not overflow horizontally at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });

      for (const path of PUBLIC_ROUTES) {
        await page.goto(path);
        await page.waitForLoadState("networkidle");

        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );

        expect(
          overflow,
          `${path} overflows horizontally at ${width}px by ${overflow}px`,
        ).toBeLessThanOrEqual(1);
      }
    });
  }

  test("public routes do not overflow at 200% text-only zoom", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });

    for (const path of PUBLIC_ROUTES) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );

      expect(
        overflow,
        `${path} overflows horizontally at 200% text zoom by ${overflow}px`,
      ).toBeLessThanOrEqual(1);
    }
  });

  test("mobile navigation is keyboard operable", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const toggle = page.getByRole("button", { name: "Open navigation menu" });
    await expect(toggle).toBeVisible();
    await toggle.click();

    const mobileNav = page.getByRole("navigation", { name: "Mobile Navigation" });
    await expect(mobileNav).toBeVisible();
    await expect(
      mobileNav.getByRole("link", { name: "Portfolio" }),
    ).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(mobileNav).toHaveCount(0);
    await expect(toggle).toBeFocused();
  });

  test("mobile contact form remains usable", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/contact");

    await expect(page.getByLabel("Full Name")).toBeVisible();
    await expect(page.getByLabel("Email Address")).toBeVisible();
    await expect(page.getByLabel("Subject")).toBeVisible();
    await expect(page.getByLabel("Message / Scope Details")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Submit Inquiry" }),
    ).toBeVisible();

    const submitBox = await page
      .getByRole("button", { name: "Submit Inquiry" })
      .boundingBox();
    expect(submitBox?.height ?? 0).toBeGreaterThanOrEqual(40);
  });
});
