import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { detectImageMimeType } from "./image-signature";

function bytes(...values: number[]): Uint8Array {
  return Uint8Array.from(values);
}

describe("detectImageMimeType", () => {
  it("detects supported raster image signatures", () => {
    assert.equal(detectImageMimeType(bytes(0xff, 0xd8, 0xff, 0xe0)), "image/jpeg");
    assert.equal(
      detectImageMimeType(
        bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a),
      ),
      "image/png",
    );
    assert.equal(
      detectImageMimeType(bytes(...[..."GIF89a"].map((c) => c.charCodeAt(0)))),
      "image/gif",
    );
    assert.equal(
      detectImageMimeType(
        bytes(
          ...[..."RIFF"].map((c) => c.charCodeAt(0)),
          0,
          0,
          0,
          0,
          ...[..."WEBP"].map((c) => c.charCodeAt(0)),
        ),
      ),
      "image/webp",
    );
    assert.equal(
      detectImageMimeType(
        bytes(
          0,
          0,
          0,
          24,
          ...[..."ftypavif"].map((c) => c.charCodeAt(0)),
        ),
      ),
      "image/avif",
    );
  });

  it("rejects non-image content and unsupported SVG", () => {
    assert.equal(detectImageMimeType(bytes(...[..."<svg"].map((c) => c.charCodeAt(0)))), null);
    assert.equal(detectImageMimeType(bytes(0x25, 0x50, 0x44, 0x46)), null);
    assert.equal(detectImageMimeType(new Uint8Array()), null);
  });
});
