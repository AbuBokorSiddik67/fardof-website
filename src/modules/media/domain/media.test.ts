import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  isAllowedImageMimeType,
  isSafeStorageKey,
  MAX_IMAGE_BYTES,
} from "./media";
import { mediaAssetMetadataSchema } from "../validation/media";

describe("media domain rules", () => {
  it("allows only supported raster image types", () => {
    assert.equal(isAllowedImageMimeType("image/png"), true);
    assert.equal(isAllowedImageMimeType("image/webp"), true);
    assert.equal(isAllowedImageMimeType("image/svg+xml"), false);
    assert.equal(isAllowedImageMimeType("application/pdf"), false);
  });

  it("accepts safe object keys and rejects traversal or absolute paths", () => {
    assert.equal(isSafeStorageKey("projects/2026/cover.webp"), true);
    assert.equal(isSafeStorageKey("../private/cover.webp"), false);
    assert.equal(isSafeStorageKey("/etc/passwd"), false);
    assert.equal(isSafeStorageKey("projects\\cover.webp"), false);
    assert.equal(isSafeStorageKey("projects/../../private.webp"), false);
  });
});

describe("mediaAssetMetadataSchema", () => {
  const valid = {
    storageKey: "projects/2026/cover.webp",
    originalFilename: "cover.webp",
    mimeType: "image/webp",
    byteSize: 1024,
    width: 1200,
    height: 800,
    altText: "Dashboard showing schedule conflicts",
  };

  it("accepts valid image metadata", () => {
    assert.equal(mediaAssetMetadataSchema.safeParse(valid).success, true);
  });

  it("rejects oversized files", () => {
    assert.equal(
      mediaAssetMetadataSchema.safeParse({
        ...valid,
        byteSize: MAX_IMAGE_BYTES + 1,
      }).success,
      false,
    );
  });

  it("rejects filenames containing path segments", () => {
    assert.equal(
      mediaAssetMetadataSchema.safeParse({
        ...valid,
        originalFilename: "../../secret.png",
      }).success,
      false,
    );
  });
});
