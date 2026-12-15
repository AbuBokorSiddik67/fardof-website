import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";

const skipReason = process.env.DATABASE_URL
  ? false
  : "DATABASE_URL is not configured";

interface InquirySuccessBody {
  success: boolean;
  data: { id?: string; status?: string; accepted?: boolean };
}

interface InquiryErrorBody {
  success: boolean;
  error: {
    code: string;
    message: string;
    details?: Array<{ field?: string; message: string }>;
  };
}

describe("POST /api/v1/inquiries (integration)", { skip: skipReason }, () => {
  type PrismaModule = typeof import("../../../lib/db");
  type InquiriesRoute = typeof import("../../../app/api/v1/inquiries/route");

  let prisma: PrismaModule["prisma"];
  let route: InquiriesRoute;
  let resetRateLimits: typeof import("../../../lib/security/rate-limit")["resetRateLimits"];

  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const email = `inquiry-${suffix}@example.com`;

  function request(
    payload: unknown,
    ip: string,
    headers: Record<string, string> = {},
  ): Request {
    return new Request("http://localhost/api/v1/inquiries", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": ip,
        ...headers,
      },
      body: JSON.stringify(payload),
    });
  }

  before(async () => {
    process.env.APP_URL ??= "http://localhost:3000";
    process.env.AUTH_SECRET ??= "integration-test-secret-value";

    prisma = (await import("../../../lib/db")).prisma;
    route = await import("../../../app/api/v1/inquiries/route");
    resetRateLimits = (await import("../../../lib/security/rate-limit"))
      .resetRateLimits;
  });

  beforeEach(() => {
    resetRateLimits();
  });

  after(async () => {
    if (prisma) {
      await prisma.inquiry.deleteMany({
        where: { email: { startsWith: `inquiry-${suffix}` } },
      });
      await prisma.inquiry.deleteMany({
        where: { email: "integration-invalid-service@example.com" },
      });
      await prisma.$disconnect();
    }
  });

  it("validates and persists a valid inquiry", async () => {
    const payload = {
      name: "Integration Person",
      email,
      company: "Integration Company",
      subject: `Integration inquiry ${suffix}`,
      message: "We would like to discuss a secure web application project.",
    };

    const response = await route.POST(request(payload, "203.0.113.10"));
    const body = (await response.json()) as InquirySuccessBody;

    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    assert.ok(body.data.id);

    const saved = await prisma.inquiry.findUnique({
      where: { id: body.data.id },
    });

    assert.equal(saved?.email, email);
    assert.equal(saved?.status, "NEW");
    assert.equal(saved?.subject, payload.subject);
  });

  it("returns field errors for invalid input", async () => {
    const response = await route.POST(
      request(
        {
          name: "A",
          email: "not-an-email",
          subject: "No",
          message: "Short",
        },
        "203.0.113.11",
      ),
    );
    const body = (await response.json()) as InquiryErrorBody;

    assert.equal(response.status, 422);
    assert.equal(body.error.code, "VALIDATION_ERROR");
    assert.ok(body.error.details?.some((detail) => detail.field === "email"));
  });

  it("rejects a service that is not published", async () => {
    const response = await route.POST(
      request(
        {
          name: "Integration Person",
          email: "integration-invalid-service@example.com",
          subject: "Invalid service selection",
          message: "This inquiry selects a service that does not exist.",
          serviceId: "missing-service-id",
        },
        "203.0.113.12",
      ),
    );
    const body = (await response.json()) as InquiryErrorBody;

    assert.equal(response.status, 422);
    assert.ok(
      body.error.details?.some((detail) => detail.field === "serviceId"),
    );
  });

  it("accepts but does not persist honeypot submissions", async () => {
    const subject = `Honeypot inquiry ${suffix}`;
    const response = await route.POST(
      request(
        {
          name: "Bot",
          email,
          subject,
          message: "This is an automated honeypot submission.",
          website: "https://spam.example",
        },
        "203.0.113.13",
      ),
    );
    const body = (await response.json()) as InquirySuccessBody;

    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.accepted, true);

    const saved = await prisma.inquiry.findFirst({ where: { subject } });
    assert.equal(saved, null);
  });

  it("rate limits repeated submissions from one client", async () => {
    const ip = "203.0.113.14";
    let lastResponse: Response | null = null;

    for (let attempt = 0; attempt < 6; attempt += 1) {
      lastResponse = await route.POST(request({}, ip));
    }

    assert.ok(lastResponse);
    assert.equal(lastResponse.status, 429);
    assert.ok(Number(lastResponse.headers.get("retry-after")) > 0);
  });

  it("rejects malformed JSON bodies", async () => {
    const response = await route.POST(
      new Request("http://localhost/api/v1/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "203.0.113.15",
        },
        body: "{not-json",
      }),
    );

    assert.equal(response.status, 400);
  });
});
