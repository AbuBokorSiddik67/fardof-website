import { expect, test, type Page } from "@playwright/test";

test.describe.configure({ mode: "serial" });

const SERVICE = {
  title: "E2E Service Lifecycle",
  slug: "e2e-service-lifecycle",
  updatedTitle: "E2E Service Lifecycle Updated",
};

const PROJECT = {
  title: "E2E Project Lifecycle",
  slug: "e2e-project-lifecycle",
};

// 1x1 transparent PNG used to exercise the real upload validation path.
const E2E_COVER_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

async function acceptNextDialog(page: Page): Promise<void> {
  page.once("dialog", (dialog) => dialog.accept());
}

async function expectNotPublished(page: Page, path: string): Promise<void> {
  // Dynamic content routes stream a shell before the slug lookup resolves, so
  // Next.js returns 200 with the not-found UI and an injected noindex tag.
  const response = await page.goto(path);
  expect([200, 404]).toContain(response?.status());
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
  await expect(
    page.locator('meta[name="robots"][content*="noindex"]').first(),
  ).toBeAttached();
}

test("Super Admin can create, edit, publish, unpublish, and archive a service", async ({
  page,
}) => {
  await page.goto("/admin/services/new");

  await page.locator("#title").fill(SERVICE.title);
  await page.locator("#slug").fill(SERVICE.slug);
  await page.locator("#summary").fill("A service created by the E2E lifecycle test.");
  await page
    .locator("#description")
    .fill("This service verifies draft visibility, publishing, editing, and archival.");
  await page.getByRole("button", { name: "Create draft service" }).click();

  await page.waitForURL(/\/admin\/services\/[^/]+\/edit$/);
  const editUrl = page.url();
  await expect(
    page.getByRole("heading", { level: 1, name: SERVICE.title }),
  ).toBeVisible();
  await expect(page.getByText("Draft", { exact: true })).toBeVisible();

  await expectNotPublished(page, `/services/${SERVICE.slug}`);

  await page.goto(editUrl);
  await page.locator("#title").fill(SERVICE.updatedTitle);
  await page.getByRole("button", { name: "Save service" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Service saved." }),
  ).toBeVisible();

  await page.goto(editUrl);
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Service status updated." }),
  ).toBeVisible();

  await page.goto(`/services/${SERVICE.slug}`);
  await expect(
    page.getByRole("heading", { level: 1, name: SERVICE.updatedTitle }),
  ).toBeVisible();

  await page.goto(editUrl);
  await page.getByRole("button", { name: "Unpublish", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Service status updated." }),
  ).toBeVisible();
  await expectNotPublished(page, `/services/${SERVICE.slug}`);

  await page.goto(editUrl);
  await acceptNextDialog(page);
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Service status updated." }),
  ).toBeVisible();
  await expectNotPublished(page, `/services/${SERVICE.slug}`);
});

test("Super Admin can create, edit, archive, and publish-block a project case study", async ({
  page,
}) => {
  await page.goto("/admin/portfolio/new");

  await page.locator("#title").fill(PROJECT.title);
  await page.locator("#slug").fill(PROJECT.slug);
  await page.locator("#projectType").selectOption("CONCEPT");
  await page
    .locator("#summary")
    .fill("A concept project created by the E2E lifecycle test.");
  await page
    .locator("#overview")
    .fill("This overview verifies that draft projects stay out of the public portfolio.");
  await page.getByRole("checkbox", { name: "Software Engineering" }).check();
  await page.getByRole("checkbox", { name: "TypeScript" }).check();
  await page.getByRole("button", { name: "Create draft project" }).click();

  await page.waitForURL(/\/admin\/portfolio\/[^/]+\/edit$/);
  const editUrl = page.url();
  await expect(
    page.getByRole("heading", { level: 1, name: PROJECT.title }),
  ).toBeVisible();
  await expect(page.getByText("Draft", { exact: true })).toBeVisible();

  await expectNotPublished(page, `/portfolio/${PROJECT.slug}`);

  await page.goto(editUrl);
  await page
    .locator("#summary")
    .fill("Updated summary saved through the E2E project lifecycle test.");
  await page.getByRole("button", { name: "Save project" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Project saved." }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Resolve these items before publishing" }),
  ).toBeVisible();
  await expect(page.getByText("Draft", { exact: true })).toBeVisible();

  await acceptNextDialog(page);
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Project status updated." }),
  ).toBeVisible();
  await expectNotPublished(page, `/portfolio/${PROJECT.slug}`);
});

test("Super Admin can unpublish, feature, unfeature, and republish seeded work", async ({
  page,
  browser,
}) => {
  await page.goto("/admin/portfolio?q=Academic+Management+Platform");
  await page.getByRole("link", { name: "Edit", exact: true }).click();
  await page.waitForURL(/\/admin\/portfolio\/[^/]+\/edit$/);
  const editUrl = page.url();

  // Publishing requires a cover image with alt text, and the image workflow is
  // part of the approved CMS scope, so exercise the real upload and gallery
  // forms before changing publication state.
  await page.goto("/admin/media");
  await page.locator("#file").setInputFiles({
    name: "e2e-cover.png",
    mimeType: "image/png",
    buffer: E2E_COVER_PNG,
  });
  await page.locator("#altText").fill("E2E cover image");
  await page.getByRole("button", { name: "Upload image" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Image uploaded." }),
  ).toBeVisible();

  const mediaSource = await page
    .getByAltText("E2E cover image")
    .getAttribute("src");
  expect(mediaSource).toMatch(/^\/media\//);
  const origin = new URL(page.url()).origin;
  const mediaUrl = `${origin}${mediaSource}`;

  const anonymousContext = await browser.newContext({
    storageState: { cookies: [], origins: [] },
  });
  try {
    // Unused media is private to administrators even when its URL is known.
    expect((await anonymousContext.request.get(mediaUrl)).status()).toBe(404);
    expect((await page.request.get(mediaUrl)).status()).toBe(200);

    await page.goto(editUrl.replace(/\/edit$/, "/images"));
    await page.locator("#mediaAssetId").selectOption({ label: "e2e-cover.png — E2E cover image" });
    await page.locator("#altText").fill("E2E cover image for the academic platform");
    await page.getByRole("checkbox", { name: "Use as the project cover image" }).check();
    await page.getByRole("button", { name: "Add image" }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Image added." }),
    ).toBeVisible();
    await expect(
      page.getByText("Cover image", { exact: true }).first(),
    ).toBeVisible();
    expect((await anonymousContext.request.get(mediaUrl)).status()).toBe(200);

    await page.goto(editUrl);
    await page.getByRole("button", { name: "Unfeature", exact: true }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Project status updated." }),
    ).toBeVisible();

    await page.goto(editUrl);
    await page.getByRole("button", { name: "Feature", exact: true }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Project status updated." }),
    ).toBeVisible();

    await page.goto(editUrl);
    await page.getByRole("button", { name: "Unpublish", exact: true }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Project status updated." }),
    ).toBeVisible();
    await expectNotPublished(page, "/portfolio/academic-management-platform");
    expect((await anonymousContext.request.get(mediaUrl)).status()).toBe(404);

    await page.goto(editUrl);
    await page.getByRole("button", { name: "Publish", exact: true }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Project status updated." }),
    ).toBeVisible();
    await page.goto("/portfolio/academic-management-platform");
    await expect(
      page.getByRole("heading", { level: 1, name: "Academic Management Platform" }),
    ).toBeVisible();
    expect((await anonymousContext.request.get(mediaUrl)).status()).toBe(200);
  } finally {
    await anonymousContext.close();
  }
});

test("Super Admin can review an inquiry, update its status, and see audit events", async ({
  page,
  request,
}) => {
  const subject = `E2E admin inquiry ${Date.now()}`;
  const response = await request.post("/api/v1/inquiries", {
    data: {
      name: "E2E Admin Inquiry",
      email: "admin-inquiry@example.com",
      company: "E2E Test Company",
      subject,
      message: "An inquiry created by the E2E admin workflow test.",
    },
  });
  expect(response.status()).toBe(201);

  await page.goto(`/admin/inquiries?q=${encodeURIComponent(subject)}`);
  await expect(page.getByRole("link", { name: subject })).toBeVisible();
  await page.getByRole("link", { name: subject }).click();

  await expect(
    page.getByRole("heading", { level: 1, name: subject }),
  ).toBeVisible();
  await page.locator("#inquiry-status").selectOption("IN_PROGRESS");
  await page.getByRole("button", { name: "Update status" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Inquiry status updated." }),
  ).toBeVisible();

  await page.goto("/admin/audit?action=INQUIRY_STATUS_CHANGED");
  const auditTable = page.getByRole("table");
  await expect(
    auditTable.getByText("Inquiry Status Changed").first(),
  ).toBeVisible();
  await expect(auditTable.getByText("E2E Super Admin").first()).toBeVisible();

  await page.goto("/admin/audit?action=SERVICE_CREATED");
  await expect(
    page.getByRole("table").getByText("Service Created").first(),
  ).toBeVisible();
});
