import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import { InquiryForm } from "./InquiryForm";

const services = [{ id: "service-1", title: "Software Engineering" }];

describe("InquiryForm", () => {
  it("uses border-color transitions and immediate focus rings on all fields", () => {
    const html = renderToStaticMarkup(<InquiryForm services={services} />);

    assert.equal(
      (html.match(/transition-\[border-color\]/g) ?? []).length,
      6,
    );
    assert.equal((html.match(/duration-\[var\(--motion-fast\)\]/g) ?? []).length, 6);
    assert.equal((html.match(/focus:ring-2/g) ?? []).length, 6);
    assert.equal((html.match(/focus:ring-brand/g) ?? []).length, 6);
    assert.equal((html.match(/outline-none/g) ?? []).length, 6);
    assert.equal((html.match(/aria-invalid="false"/g) ?? []).length, 6);
    assert.match(html, /aria-busy="false"/);
    assert.doesNotMatch(html, /transition-all/);
    assert.doesNotMatch(html, /animate-/);
    assert.doesNotMatch(html, /shake/i);
    assert.doesNotMatch(html, /disabled=""/);
    assert.match(html, />Submit Inquiry</);
  });
});
