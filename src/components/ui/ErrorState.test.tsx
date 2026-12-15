import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import { ErrorState } from "./ErrorState";

describe("ErrorState", () => {
  it("renders a recoverable fallback with a retry action", () => {
    const html = renderToStaticMarkup(
      <ErrorState error={undefined} retry={() => undefined} />,
    );

    assert.match(html, /role="alert"/);
    assert.match(html, /We could not load this page/);
    assert.match(html, /Try again/);
    assert.match(html, /Return home/);
  });

  it("shows the safe digest without exposing the raw error message", () => {
    const html = renderToStaticMarkup(
      <ErrorState
        error={{ digest: "digest-123", message: "internal database detail" }}
        retry={() => undefined}
      />,
    );

    assert.match(html, /digest-123/);
    assert.doesNotMatch(html, /internal database detail/);
  });

  it("supports a custom global-error title and description", () => {
    const html = renderToStaticMarkup(
      <ErrorState
        error={undefined}
        retry={() => undefined}
        title="The site could not load"
        description="Try again shortly."
      />,
    );

    assert.match(html, /The site could not load/);
    assert.match(html, /Try again shortly\./);
  });
});
