import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import { LoadingRegion, Skeleton } from "./Skeleton";

describe("Skeleton", () => {
  it("marks decorative blocks as hidden with the shared pulse class", () => {
    const html = renderToStaticMarkup(
      <Skeleton className="h-4 w-full rounded bg-slate-100" />,
    );

    assert.match(html, /aria-hidden="true"/);
    assert.match(html, /skeleton-pulse/);
  });
});

describe("LoadingRegion", () => {
  it("exposes one busy status message and hides decorative skeleton content", () => {
    const html = renderToStaticMarkup(
      <LoadingRegion label="Loading portfolio projects…">
        <Skeleton className="h-4 w-full rounded" />
      </LoadingRegion>,
    );

    assert.match(html, /role="status"/);
    assert.match(html, /aria-live="polite"/);
    assert.match(html, /aria-busy="true"/);
    assert.match(html, /Loading portfolio projects…/);
    assert.equal((html.match(/role="status"/g) ?? []).length, 1);
    assert.equal((html.match(/aria-hidden="true"/g) ?? []).length, 2);
  });
});
