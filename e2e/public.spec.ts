import { expect, test } from "@playwright/test";

test.describe("public website", () => {
  test("home page presents the value proposition and featured work", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Engineering modern software, AI automation, and secure cloud platforms.",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Start an Inquiry" }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Featured Case Studies" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Academic Management Platform" }),
    ).toBeVisible();
  });

  test("primary navigation reaches every approved public page", async ({
    page,
  }) => {
    await page.goto("/");

    for (const [label, path, heading] of [
      ["Services", "/services", "Comprehensive Technology Services"],
      ["Portfolio", "/portfolio", "Selected Work & Case Studies"],
      ["About", "/about", "Building High-Impact Technology Solutions"],
      ["Contact", "/contact", "Start a Technical Inquiry"],
    ] as const) {
      await page.getByRole("navigation").getByRole("link", { name: label }).first().click();
      await page.waitForURL(new RegExp(`${path.replace("/", "\\/")}$`));
      await expect(
        page.getByRole("heading", { level: 1, name: heading }),
      ).toBeVisible();
    }
  });

  test("services listing links to a published service detail page", async ({
    page,
  }) => {
    await page.goto("/services");

    await expect(
      page.getByRole("heading", { name: "Software Engineering" }).first(),
    ).toBeVisible();

    const card = page
      .locator("div")
      .filter({ has: page.getByRole("heading", { name: "Software Engineering" }).first() })
      .filter({ has: page.getByRole("link", { name: "Service Details" }) })
      .last();

    await card.getByRole("link", { name: "Service Details" }).click();
    await page.waitForURL(/\/services\/software-engineering$/);
    await expect(
      page.getByRole("heading", { level: 1, name: /Software Engineering/ }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "How we approach this service" }),
    ).toBeVisible();
  });

  test("portfolio category filters show only matching published projects", async ({
    page,
  }) => {
    await page.goto("/portfolio");

    await expect(page.getByText("4 published projects.")).toBeVisible();

    const filters = page.getByRole("navigation", {
      name: "Filter projects by category",
    });
    await expect(
      filters.getByRole("link", { name: "All projects" }),
    ).toHaveAttribute("aria-current", "page");

    await filters
      .getByRole("link", { name: /^AI Engineering & Automation/ })
      .click();
    await page.waitForURL(/category=ai-engineering-automation/);

    await expect(
      page.getByText("1 published project in AI Engineering & Automation."),
    ).toBeVisible();
    await expect(
      filters.getByRole("link", { name: /^AI Engineering & Automation/ }),
    ).toHaveAttribute("aria-current", "page");
    await expect(
      filters.getByRole("link", { name: "All projects" }),
    ).not.toHaveAttribute("aria-current", "page");
    await expect(
      page.getByRole("link", { name: "AI Document Intelligence Engine" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Academic Management Platform" }),
    ).toHaveCount(0);

    await filters.getByRole("link", { name: "All projects" }).click();
    await page.waitForURL(/\/portfolio$/);
    await expect(page.getByText("4 published projects.")).toBeVisible();
    await expect(
      filters.getByRole("link", { name: "All projects" }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("project detail renders the complete case study", async ({ page }) => {
    await page.goto("/portfolio/academic-management-platform");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Academic Management Platform",
      }),
    ).toBeVisible();
    await expect(page.getByText("Personal Project", { exact: true }).first()).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "The Challenge" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Engineering Solution" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Key Features & Responsibilities" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Technology Stack" }),
    ).toBeVisible();
  });

  test("draft or unknown projects are not publicly reachable", async ({
    page,
  }) => {
    // Next.js streams a 200 shell before request-time content resolves, so the
    // not-found UI is paired with an injected noindex directive instead of a
    // guaranteed 404 status for dynamic content routes.
    const response = await page.goto("/portfolio/does-not-exist");
    expect([200, 404]).toContain(response?.status());
    await expect(
      page.getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
    await expect(
      page.locator('meta[name="robots"][content*="noindex"]').first(),
    ).toBeAttached();
  });
});

test.describe("SEO and response security", () => {
  test("public pages publish canonical, Open Graph, and Twitter metadata", async ({
    page,
  }) => {
    await page.goto("/portfolio/academic-management-platform");

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/portfolio\/academic-management-platform$/,
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      /Academic Management Platform/,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      /\/portfolio\/academic-management-platform$/,
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /^https?:\/\/.+/,
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
  });

  test("admin sign-in is excluded from indexing", async ({ page }) => {
    await page.goto("/admin/sign-in");
    await expect(
      page.locator('meta[name="robots"][content*="noindex"]').first(),
    ).toBeAttached();
  });

  test("sitemap lists public routes and excludes private areas", async ({
    request,
  }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);

    const body = await response.text();
    expect(response.headers()["content-type"]).toContain("application/xml");
    expect(body).toContain("/portfolio/academic-management-platform");
    expect(body).toContain("/services/software-engineering");
    expect(body).not.toContain("/admin");
    expect(body).not.toContain("/api/");
  });

  test("robots.txt points to the sitemap and disallows private areas", async ({
    request,
  }) => {
    const response = await request.get("/robots.txt");
    expect(response.status()).toBe(200);

    const body = await response.text();
    expect(body).toContain("Disallow: /admin");
    expect(body).toContain("Disallow: /api/");
    expect(body).toContain("Sitemap:");
    expect(body).toContain("/sitemap.xml");
  });

  test("security headers are applied and framework version is hidden", async ({
    request,
  }) => {
    const response = await request.get("/");
    const headers = response.headers();

    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();
  });
});
