import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";

import {
  isBlobStorageEnabled,
  readImageFile,
  removeImageFile,
  saveImageFile,
} from "@/lib/media/storage";

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

const ORIGINAL_ENV = {
  BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN,
  BLOB_STORE_ID: process.env.BLOB_STORE_ID,
  VERCEL: process.env.VERCEL,
  MEDIA_STORAGE_DIR: process.env.MEDIA_STORAGE_DIR,
};

let mediaDir: string;

beforeEach(async () => {
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.BLOB_STORE_ID;
  delete process.env.VERCEL;
  mediaDir = await mkdtemp(path.join(tmpdir(), "media-storage-"));
  process.env.MEDIA_STORAGE_DIR = mediaDir;
});

afterEach(async () => {
  for (const [key, value] of Object.entries(ORIGINAL_ENV)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }

  await rm(mediaDir, { recursive: true, force: true });
});

test("selects Blob storage when a store or read-write token is configured", () => {
  assert.equal(isBlobStorageEnabled(), false);

  process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_...";
  assert.equal(isBlobStorageEnabled(), false);

  process.env.BLOB_STORE_ID = "store_test";
  assert.equal(isBlobStorageEnabled(), true);

  delete process.env.BLOB_STORE_ID;
  process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_test";
  assert.equal(isBlobStorageEnabled(), true);
});

test("round-trips an image through the local development fallback", async () => {
  const file = new File([PNG_SIGNATURE], "cover.png", { type: "image/png" });
  const stored = await saveImageFile(file);

  assert.equal(stored.mimeType, "image/png");
  assert.match(stored.storageKey, /\.png$/);
  assert.deepEqual(await readImageFile(stored.storageKey), PNG_SIGNATURE);

  await removeImageFile(stored.storageKey);
  await assert.rejects(() => readImageFile(stored.storageKey));
});

test("rejects unsupported file contents", async () => {
  const file = new File(["not an image"], "cover.png", { type: "image/png" });
  await assert.rejects(
    () => saveImageFile(file),
    /Upload a JPEG, PNG, WebP, AVIF, or GIF image/,
  );
});
