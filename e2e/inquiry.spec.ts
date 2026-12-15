import { expect, test } from "@playwright/test";

test("visitor can submit an inquiry and receive a success state", async ({
  page,
}) => {
  await page.goto("/contact");

  await page.getByLabel("Full Name").fill("E2E Visitor");
  await page.getByLabel("Email Address").fill("visitor@example.com");
  await page.locator("#company").fill("E2E Test Company");
  await page.locator("#serviceId").selectOption({ label: "Software Engineering" });
  await page.getByLabel("Subject").fill("E2E inquiry submission");
  await page
    .getByLabel("Message / Scope Details")
    .fill("This is an automated end-to-end test inquiry for the contact form.");

  await page.getByRole("button", { name: "Submit Inquiry" }).click();

  await expect(
    page.getByRole("heading", { name: "Inquiry Received" }),
  ).toBeVisible();
  await expect(
    page.getByText("Thank you for reaching out.", { exact: false }),
  ).toBeVisible();
});

test("public inquiry API rejects invalid input with safe field errors", async ({
  request,
}) => {
  const response = await request.post("/api/v1/inquiries", {
    data: {
      name: "A",
      email: "not-an-email",
      subject: "",
      message: "",
    },
  });

  expect(response.status()).toBe(422);
  const payload = await response.json();
  expect(payload.success).toBe(false);
  expect(payload.error.code).toBe("VALIDATION_ERROR");
  expect(payload.error.message).toBe("Please check the submitted information.");
  expect(Array.isArray(payload.error.details)).toBe(true);
  expect(
    payload.error.details.some((detail: { field?: string }) => detail.field === "email"),
  ).toBe(true);
  expect(JSON.stringify(payload)).not.toMatch(/stack|prisma|postgres/i);
});

test("honeypot submissions are acknowledged without persisting", async ({
  request,
}) => {
  const response = await request.post("/api/v1/inquiries", {
    data: {
      name: "Automated Bot",
      email: "bot@example.com",
      subject: "Spam subject",
      message: "This message should never be stored by the inquiry pipeline.",
      website: "https://spam.example.com",
    },
  });

  expect(response.status()).toBe(201);
  const payload = await response.json();
  expect(payload.success).toBe(true);
  expect(payload.data).toEqual({ accepted: true });
});
