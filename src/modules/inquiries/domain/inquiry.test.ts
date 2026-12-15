import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { INQUIRY_STATUSES, isInquiryStatus } from "./inquiry";

describe("inquiry statuses", () => {
  it("contains exactly the approved statuses", () => {
    assert.deepEqual(INQUIRY_STATUSES, [
      "NEW",
      "IN_PROGRESS",
      "RESPONDED",
      "CLOSED",
      "SPAM",
    ]);
  });

  it("recognizes approved statuses and rejects unknown values", () => {
    assert.equal(isInquiryStatus("NEW"), true);
    assert.equal(isInquiryStatus("SPAM"), true);
    assert.equal(isInquiryStatus("ARCHIVED"), false);
  });
});
