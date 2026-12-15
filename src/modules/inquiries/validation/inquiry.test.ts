import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { inquirySubmissionSchema } from "./inquiry";

const validPayload = {
  name: "Example Person",
  email: "Person@Example.COM",
  company: "Example Ltd",
  subject: "Website development",
  message: "We need a company website and portfolio.",
};

describe("inquirySubmissionSchema", () => {
  it("normalizes email and trims text fields", () => {
    const parsed = inquirySubmissionSchema.parse({
      ...validPayload,
      name: "  Example Person ",
      email: " Person@Example.COM ",
      subject: " Website development ",
    });

    assert.equal(parsed.name, "Example Person");
    assert.equal(parsed.email, "person@example.com");
    assert.equal(parsed.subject, "Website development");
  });

  it("treats an empty company and service as omitted", () => {
    const parsed = inquirySubmissionSchema.parse({
      ...validPayload,
      company: "   ",
      serviceId: "",
    });

    assert.equal(parsed.company, undefined);
    assert.equal(parsed.serviceId, undefined);
  });

  it("rejects invalid email addresses", () => {
    assert.equal(
      inquirySubmissionSchema.safeParse({
        ...validPayload,
        email: "not-an-email",
      }).success,
      false,
    );
  });

  it("rejects short messages", () => {
    assert.equal(
      inquirySubmissionSchema.safeParse({
        ...validPayload,
        message: "too short",
      }).success,
      false,
    );
  });

  it("strips non-editable fields such as status", () => {
    const parsed = inquirySubmissionSchema.parse({
      ...validPayload,
      status: "CLOSED",
    });

    assert.equal("status" in parsed, false);
  });
});
