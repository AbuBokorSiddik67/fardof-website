import { expect, test } from "@playwright/test";

interface LabMetrics {
  ttfbMs: number;
  domContentLoadedMs: number;
  lcpMs: number;
  cls: number;
  transferKiB: number;
}

async function collectMetrics(
  page: import("@playwright/test").Page,
  path: string,
): Promise<LabMetrics> {
  await page.goto(path);
  await page.waitForLoadState("networkidle");

  return page.evaluate(async () => {
    const navigation = performance.getEntriesByType(
      "navigation",
    )[0] as PerformanceNavigationTiming;

    const lcp = await new Promise<number>((resolve) => {
      let value = 0;
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) value = last.startTime;
      });

      try {
        observer.observe({ type: "largest-contentful-paint", buffered: true });
      } catch {
        resolve(0);
        return;
      }

      window.setTimeout(() => {
        observer.disconnect();
        resolve(value);
      }, 1_000);
    });

    const layoutShifts = performance.getEntriesByType(
      "layout-shift",
    ) as Array<PerformanceEntry & { value: number; hadRecentInput: boolean }>;
    const cls = layoutShifts.reduce(
      (total, entry) =>
        entry.hadRecentInput ? total : total + entry.value,
      0,
    );

    const resources = performance.getEntriesByType(
      "resource",
    ) as PerformanceResourceTiming[];
    const transferBytes = resources.reduce(
      (total, resource) => total + (resource.transferSize ?? 0),
      0,
    );

    return {
      ttfbMs: Math.round(navigation.responseStart),
      domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
      lcpMs: Math.round(lcp),
      cls: Number(cls.toFixed(4)),
      transferKiB: Math.round(transferBytes / 1024),
    };
  });
}

test.describe("Core Web Vitals lab review", () => {
  for (const path of ["/", "/portfolio"]) {
    test(`${path} stays within the lab performance budget`, async ({ page }) => {
      const metrics = await collectMetrics(page, path);
      console.log(`[CWV] ${path}`, JSON.stringify(metrics));

      expect(metrics.ttfbMs).toBeLessThan(2_000);
      expect(metrics.lcpMs).toBeLessThan(4_000);
      expect(metrics.cls).toBeLessThan(0.1);
      expect(metrics.transferKiB).toBeLessThan(900);
    });
  }
});
