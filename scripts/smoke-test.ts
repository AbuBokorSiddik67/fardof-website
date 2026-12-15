import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

if (existsSync(".env")) {
  loadEnvFile(".env");
}

const baseUrl = process.env.SMOKE_BASE_URL ?? process.env.APP_URL;

if (!baseUrl) {
  console.error("SMOKE_BASE_URL or APP_URL is required for smoke tests.");
  process.exit(1);
}

const base = new URL(baseUrl);

if (
  base.protocol !== "https:" &&
  !["localhost", "127.0.0.1", "::1"].includes(base.hostname)
) {
  console.warn(
    `Warning: smoke-testing a non-HTTPS host (${base.origin}). Production must use HTTPS.`,
  );
}

const failures: string[] = [];

async function check(
  name: string,
  run: () => Promise<void>,
): Promise<void> {
  try {
    await run();
    console.log(`PASS  ${name}`);
  } catch (error) {
    failures.push(`${name}: ${error instanceof Error ? error.message : String(error)}`);
    console.error(
      `FAIL  ${name}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

const requestTimeout = AbortSignal.timeout(15_000);

async function get(pathname: string, redirect: RequestRedirect = "follow") {
  return fetch(new URL(pathname, base), {
    redirect,
    signal: requestTimeout,
    headers: { "user-agent": "company-website-smoke-test/1.0" },
  });
}

const HTML_PAGES: Array<[string, string]> = [
  ["/", "Engineering modern software"],
  ["/about", "Building High-Impact Technology Solutions"],
  ["/services", "Comprehensive Technology Services"],
  ["/portfolio", "Selected Work"],
  ["/contact", "Start a Technical Inquiry"],
];

async function main(): Promise<void> {
  for (const [pathname, marker] of HTML_PAGES) {
    await check(`GET ${pathname}`, async () => {
      const response = await get(pathname);
      assert(response.status === 200, `expected 200, received ${response.status}`);
      assert(
        response.headers.get("content-type")?.includes("text/html"),
        "expected an HTML response",
      );
      const body = await response.text();
      assert(body.includes(marker), `expected page marker "${marker}"`);
    });
  }

  await check("GET /sitemap.xml", async () => {
    const response = await get("/sitemap.xml");
    assert(response.status === 200, `expected 200, received ${response.status}`);
    const body = await response.text();
    assert(body.includes("<urlset"), "expected a sitemap urlset");
    assert(body.includes("/services/"), "expected service URLs in the sitemap");
    assert(body.includes("/portfolio/"), "expected portfolio URLs in the sitemap");
    assert(!body.includes("/admin"), "admin routes must not be in the sitemap");
  });

  await check("GET /robots.txt", async () => {
    const response = await get("/robots.txt");
    assert(response.status === 200, `expected 200, received ${response.status}`);
    const body = await response.text();
    assert(body.includes("Disallow: /admin"), "expected /admin to be disallowed");
    assert(body.includes("Sitemap:"), "expected a sitemap reference");
  });

  await check("GET /api/v1/services", async () => {
    const response = await get("/api/v1/services");
    assert(response.status === 200, `expected 200, received ${response.status}`);
    const payload = await response.json();
    assert(payload.success === true, "expected success=true");
    assert(Array.isArray(payload.data), "expected a data array");
  });

  await check("GET /api/v1/portfolio", async () => {
    const response = await get("/api/v1/portfolio");
    assert(response.status === 200, `expected 200, received ${response.status}`);
    const payload = await response.json();
    assert(payload.success === true, "expected success=true");
    assert(Array.isArray(payload.data), "expected a data array");
  });

  await check("GET /admin redirects to sign-in", async () => {
    const response = await get("/admin", "manual");
    assert(
      [302, 303, 307, 308].includes(response.status),
      `expected a redirect, received ${response.status}`,
    );
    assert(
      response.headers.get("location")?.includes("/admin/sign-in") ?? false,
      "expected redirect to /admin/sign-in",
    );
  });

  await check("GET /admin/sign-in", async () => {
    const response = await get("/admin/sign-in");
    assert(response.status === 200, `expected 200, received ${response.status}`);
    const body = await response.text();
    assert(body.includes("Admin sign in"), "expected the sign-in page");
    assert(body.includes("noindex"), "expected admin sign-in to be noindex");
  });

  await check("unknown route returns 404", async () => {
    const response = await get("/this-route-does-not-exist");
    assert(response.status === 404, `expected 404, received ${response.status}`);
  });

  await check("security headers", async () => {
    const response = await get("/");
    assert(
      response.headers.get("content-security-policy")?.includes("default-src 'self'") ??
        false,
      "expected a content security policy",
    );
    assert(
      response.headers.get("x-content-type-options") === "nosniff",
      "expected X-Content-Type-Options: nosniff",
    );
    assert(
      response.headers.get("x-frame-options") === "DENY",
      "expected X-Frame-Options: DENY",
    );
    assert(
      response.headers.get("x-powered-by") === null,
      "X-Powered-By must not be exposed",
    );
  });

  await check("honeypot inquiry is accepted without persistence", async () => {
    const response = await fetch(new URL("/api/v1/inquiries", base), {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: requestTimeout,
      body: JSON.stringify({
        name: "Smoke Test",
        email: "smoke@example.com",
        subject: "Smoke test inquiry",
        message: "This honeypot submission should not be persisted.",
        website: "https://spam.example.com",
      }),
    });
    assert(response.status === 201, `expected 201, received ${response.status}`);
    const payload = await response.json();
    assert(payload.data?.accepted === true, "expected the honeypot success response");
  });

  console.log(`\nSmoke test base: ${base.origin}`);

  if (failures.length > 0) {
    console.error(`\n${failures.length} smoke check(s) failed.`);
    process.exitCode = 1;
    return;
  }

  console.log("All smoke checks passed.");
}

main().catch((error: unknown) => {
  console.error("Smoke test run failed:", error);
  process.exitCode = 1;
});
