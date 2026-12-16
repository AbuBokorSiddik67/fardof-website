import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Entrance animations fade content in from opacity 0. Scanning mid-animation
 * reports transient contrast values, so wait for finite animations to finish.
 * Infinite decorative animations are ignored.
 */
async function waitForFiniteAnimations(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const animations = document.getAnimations().filter((animation) => {
      const timing = animation.effect?.getComputedTiming();
      return timing?.iterations !== Infinity;
    });

    await Promise.all(
      animations.map((animation) =>
        animation.finished.catch(() => undefined),
      ),
    );
  });
}

const PAGES = [
  "/",
  "/about",
  "/services",
  "/services/software-engineering",
  "/portfolio",
  "/portfolio/academic-management-platform",
  "/contact",
  "/admin/sign-in",
] as const;

test.describe("accessibility", () => {
  for (const path of PAGES) {
    test(`${path} has no automated WCAG 2.2 A/AA violations`, async ({
      page,
    }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await waitForFiniteAnimations(page);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      expect(
        results.violations,
        results.violations
          .map(
            (violation) =>
              `${violation.id}: ${violation.help} (${violation.nodes.length} node(s))`,
          )
          .join("\n"),
      ).toEqual([]);
    });
  }

  test("skip link is the first focus target and moves focus to main content", async ({
    page,
  }) => {
    await page.goto("/");

    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Skip to main content" });
    await expect(skipLink).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main-content$/);
    await expect(page.locator("#main-content")).toBeFocused();
  });

  test("reduced motion disables decorative animations without removing state transitions", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const computed = await page.evaluate(() => {
      const host = document.createElement("div");
      host.innerHTML = `
        <div class="skeleton-pulse"></div>
        <div class="brand-loader-lockup"></div>
        <div class="brand-loader-progress"></div>
        <div class="animate-spin motion-reduce:animate-none"></div>
        <div class="nav-indicator"></div>
        <div class="mobile-nav-enter"></div>
        <div class="results-fade-in"></div>
        <div class="error-banner-enter"></div>
        <div class="success-panel-enter"></div>
        <div class="success-check-enter"></div>
      `;
      document.body.appendChild(host);

      const animationName = (selector: string) => {
        const element = host.querySelector(selector);
        return element ? getComputedStyle(element).animationName : null;
      };

      const result = {
        skeleton: animationName(".skeleton-pulse"),
        loaderLockup: animationName(".brand-loader-lockup"),
        loaderProgress: animationName(".brand-loader-progress"),
        spinner: animationName(".animate-spin"),
        navIndicator: animationName(".nav-indicator"),
        mobileMenu: animationName(".mobile-nav-enter"),
        resultsFade: animationName(".results-fade-in"),
        errorBanner: animationName(".error-banner-enter"),
        successPanel: animationName(".success-panel-enter"),
        successCheck: animationName(".success-check-enter"),
      };

      host.remove();
      return result;
    });

    expect(computed).toEqual({
      skeleton: "none",
      loaderLockup: "none",
      loaderProgress: "none",
      spinner: "none",
      navIndicator: "none",
      mobileMenu: "none",
      resultsFade: "none",
      errorBanner: "none",
      successPanel: "none",
      successCheck: "none",
    });

    const stateTransitionDuration = await page
      .locator("#main-content a")
      .first()
      .evaluate((element) => getComputedStyle(element).transitionDuration);

    expect(stateTransitionDuration).not.toBe("0s");
  });
});
