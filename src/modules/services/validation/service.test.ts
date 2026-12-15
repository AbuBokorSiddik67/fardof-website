import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { serviceCreateSchema } from "./service";

const validPayload = {
  title: "Software Engineering",
  slug: "software-engineering",
  summary:
    "Production-ready web applications, custom platforms, and APIs.",
  description:
    "We design and build custom full-stack applications for complex business workflows.",
  sortOrder: 1,
  seoTitle: "Software Engineering Services",
  seoDescription:
    "Full-stack application engineering with Next.js and PostgreSQL.",
};

describe("serviceCreateSchema", () => {
  it("accepts a valid service payload", () => {
    const parsed = serviceCreateSchema.parse(validPayload);

    assert.equal(parsed.slug, "software-engineering");
    assert.equal(parsed.sortOrder, 1);
  });

  it("defaults sort order to zero", () => {
    const parsed = serviceCreateSchema.parse({
      ...validPayload,
      sortOrder: undefined,
    });

    assert.equal(parsed.sortOrder, 0);
  });

  it("rejects invalid slugs and negative sort order", () => {
    assert.equal(
      serviceCreateSchema.safeParse({
        ...validPayload,
        slug: "Software Engineering",
      }).success,
      false,
    );
    assert.equal(
      serviceCreateSchema.safeParse({
        ...validPayload,
        sortOrder: -1,
      }).success,
      false,
    );
  });

  it("does not accept a lifecycle status from the client", () => {
    const parsed = serviceCreateSchema.parse({
      ...validPayload,
      status: "PUBLISHED",
    });

    assert.equal("status" in parsed, false);
  });
});
