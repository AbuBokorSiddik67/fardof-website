import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import { BRAND } from "@/lib/brand";

import { BrandLoading } from "./BrandLoading";

describe("BrandLoading", () => {
  it("announces one stable branded loading message", () => {
    const html = renderToStaticMarkup(
      <BrandLoading label="Loading content…" />,
    );

    assert.match(html, /role="status"/);
    assert.match(html, /aria-live="polite"/);
    assert.match(html, /aria-busy="true"/);
    assert.match(html, new RegExp(`${BRAND.name} — Loading content…`));
  });

  it("hides the simplified animated wordmark from assistive technology", () => {
    const html = renderToStaticMarkup(<BrandLoading />);

    assert.match(html, /aria-hidden="true"/);
    assert.match(html, /brand-loader-lockup/);
    assert.match(html, /brand-loader-progress/);
    assert.doesNotMatch(html, /brand-loader-letter/);
    assert.match(html, new RegExp(BRAND.name));
  });
});
