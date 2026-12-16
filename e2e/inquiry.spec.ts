import { expect, test, type Page } from "@playwright/test";

async function fillValidInquiry(page: Page, suffix: string): Promise<void> {
  await page.getByLabel("Full Name").fill("E2E Visitor");
  await page.getByLabel("Email Address").fill(`visitor-${suffix}@example.com`);
  await page.locator("#company").fill("E2E Test Company");
  await page.locator("#serviceId").selectOption({ label: "Software Engineering" });
  await page.getByLabel("Subject").fill(`E2E inquiry submission ${suffix}`);
  await page
    .getByLabel("Message / Scope Details")
    .fill("This is an automated end-to-end test inquiry for the contact form.");
}

test("visitor can submit an inquiry and receive an accessible success state", async ({
  page,
}) => {
  await page.goto("/contact");
  await fillValidInquiry(page, "default");

  await page.getByRole("button", { name: "Submit Inquiry" }).click();

  const heading = page.getByRole("heading", { name: "Inquiry Received" });
  await expect(heading).toBeVisible();
  await expect(heading).toBeFocused();
  await expect(
    page.getByText("Thank you for reaching out.", { exact: false }),
  ).toBeVisible();
  await expect(page.locator(".success-panel-enter")).toBeVisible();
  await expect(page.locator(".success-check-enter")).toHaveAttribute(
    "aria-hidden",
    "true",
  );

  const successAnimations = await page.evaluate(() => ({
    panel: getComputedStyle(document.querySelector(".success-panel-enter")!)
      .animationName,
    check: getComputedStyle(document.querySelector(".success-check-enter")!)
      .animationName,
  }));
  expect(successAnimations).toEqual({
    panel: "success-panel-in",
    check: "success-check-in",
  });
});

test("form fields keep immediate focus rings and border-color transitions", async ({
  page,
}) => {
  await page.goto("/contact");
  await page.waitForLoadState("networkidle");

  const input = page.getByLabel("Full Name");
  const base = await input.evaluate((element) => {
    const styles = getComputedStyle(element);
    return {
      transitionProperty: styles.transitionProperty,
      transitionDuration: styles.transitionDuration,
      borderColor: styles.borderColor,
    };
  });
  expect(base.transitionProperty).toBe("border-color");
  expect(base.transitionDuration).toBe("0.12s");

  await input.focus();
  const focused = await input.evaluate((element) => {
    const styles = getComputedStyle(element);
    return {
      boxShadow: styles.boxShadow,
      borderColor: styles.borderColor,
    };
  });
  expect(focused.boxShadow).not.toBe("none");
  expect(focused.borderColor).not.toBe(base.borderColor);
});

test("validation errors appear immediately with opacity-only banner feedback", async ({
  page,
}) => {
  await page.route("**/api/v1/inquiries", async (route) => {
    await route.fulfill({
      status: 422,
      contentType: "application/json",
      body: JSON.stringify({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please check the submitted information.",
          details: [
            { field: "email", message: "Enter a valid email address" },
            { field: "name", message: "Name must be at least 2 characters" },
          ],
        },
      }),
    });
  });

  await page.goto("/contact");
  await fillValidInquiry(page, "validation");
  await page.getByRole("button", { name: "Submit Inquiry" }).click();

  const alert = page.locator('[role="alert"].error-banner-enter');
  await expect(alert).toBeVisible();
  await expect(alert).toHaveText("Please check the submitted information.");
  await expect(alert).toHaveClass(/error-banner-enter/);

  const alertAnimation = await alert.evaluate(
    (element) => getComputedStyle(element).animationName,
  );
  expect(alertAnimation).toBe("error-banner-in");

  const email = page.getByLabel("Email Address");
  await expect(email).toHaveAttribute("aria-invalid", "true");
  const describedBy = await email.getAttribute("aria-describedby");
  expect(describedBy).toBeTruthy();

  const emailError = page.locator(`[id="${describedBy}"]`);
  await expect(emailError).toHaveText("Enter a valid email address");

  const fieldState = await email.evaluate((element) => {
    const styles = getComputedStyle(element);
    return {
      borderColor: styles.borderColor,
      transitionProperty: styles.transitionProperty,
    };
  });
  expect(fieldState.borderColor).not.toBe("rgb(203, 213, 225)");
  expect(fieldState.transitionProperty).toBe("none");
  expect(
    await emailError.evaluate(
      (element) => getComputedStyle(element).animationName,
    ),
  ).toBe("none");

  await expect(page.getByLabel("Full Name")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
});

test("submission immediately disables the button and announces progress", async ({
  page,
}) => {
  await page.route("**/api/v1/inquiries", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({ success: true, data: { accepted: true } }),
    });
  });

  await page.goto("/contact");
  await fillValidInquiry(page, "pending");
  await page.getByRole("button", { name: "Submit Inquiry" }).click();

  await expect(
    page.getByRole("button", { name: "Submitting..." }),
  ).toBeDisabled();
  await expect(page.locator('form[aria-busy="true"]')).toHaveCount(1);
  await expect(page.locator("form p.sr-only")).toHaveText(
    "Submitting your inquiry.",
  );
  await expect(
    page.getByRole("heading", { name: "Inquiry Received" }),
  ).toBeVisible();
});

test("success state is instant and static under reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/v1/inquiries", async (route) => {
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({ success: true, data: { accepted: true } }),
    });
  });

  await page.goto("/contact");
  await fillValidInquiry(page, "reduced-motion");
  await page.getByRole("button", { name: "Submit Inquiry" }).click();

  const heading = page.getByRole("heading", { name: "Inquiry Received" });
  await expect(heading).toBeVisible();
  await expect(heading).toBeFocused();

  const animations = await page.evaluate(() => ({
    panel: {
      animationName: getComputedStyle(
        document.querySelector(".success-panel-enter")!,
      ).animationName,
      transform: getComputedStyle(
        document.querySelector(".success-panel-enter")!,
      ).transform,
      opacity: getComputedStyle(
        document.querySelector(".success-panel-enter")!,
      ).opacity,
    },
    check: getComputedStyle(document.querySelector(".success-check-enter")!)
      .animationName,
  }));

  expect(animations).toEqual({
    panel: { animationName: "none", transform: "none", opacity: "1" },
    check: "none",
  });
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
