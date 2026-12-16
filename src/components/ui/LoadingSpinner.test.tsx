import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import { LoadingSpinner } from "./LoadingSpinner";

describe("LoadingSpinner", () => {
  it("announces the loading state politely", () => {
    const html = renderToStaticMarkup(<LoadingSpinner label="Loading content…" />);

    assert.match(html, /role="status"/);
    assert.match(html, /aria-live="polite"/);
    assert.match(html, /aria-busy="true"/);
    assert.match(html, /Loading content…/);
  });

  it("hides the spinning ring from assistive technology and disables rotation for reduced motion", () => {
    const html = renderToStaticMarkup(<LoadingSpinner />);

    assert.match(html, /aria-hidden="true"/);
    assert.match(html, /animate-spin/);
    assert.match(html, /motion-reduce:animate-none/);
  });
});
