import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, test } from "node:test";

import {
  isBlobStorageEnabled,
  MediaUploadError,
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
  VERCEL_OIDC_TOKEN: process.env.VERCEL_OIDC_TOKEN,
  VERCEL_BLOB_API_URL: process.env.VERCEL_BLOB_API_URL,
  MEDIA_STORAGE_DIR: process.env.MEDIA_STORAGE_DIR,
};

let mediaDir: string;

beforeEach(async () => {
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.BLOB_STORE_ID;
  delete process.env.VERCEL;
  delete process.env.VERCEL_OIDC_TOKEN;
  delete process.env.VERCEL_BLOB_API_URL;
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

test("uploads privately to the configured Blob store using token auth", async () => {
  let capturedAccess = "";
  let capturedAuthorization = "";
  let capturedStore = "";

  const server = createServer((request, response) => {
    capturedAccess = String(request.headers["x-vercel-blob-access"] ?? "");
    capturedAuthorization = String(request.headers.authorization ?? "");
    capturedStore = String(request.headers["x-vercel-blob-store-id"] ?? "");
    request.resume();
    response.writeHead(200, { "content-type": "application/json" });
    response.end(
      JSON.stringify({
        url: "https://teststore.private.blob.vercel-storage.com/2026/12/cover.png",
        downloadUrl:
          "https://teststore.private.blob.vercel-storage.com/2026/12/cover.png?download=1",
        pathname: "2026/12/cover.png",
        contentType: "image/png",
        contentDisposition: "inline; filename=\"cover.png\"",
        etag: "etag-1",
      }),
    );
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;

  process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_teststore_secret";
  process.env.VERCEL_BLOB_API_URL = `http://127.0.0.1:${port}`;

  try {
    const file = new File([PNG_SIGNATURE], "cover.png", { type: "image/png" });
    const stored = await saveImageFile(file);

    assert.equal(stored.mimeType, "image/png");
    assert.equal(capturedAccess, "private");
    assert.equal(capturedAuthorization, "Bearer vercel_blob_rw_teststore_secret");
    assert.equal(capturedStore, "teststore");
  } finally {
    delete process.env.BLOB_READ_WRITE_TOKEN;
    delete process.env.VERCEL_BLOB_API_URL;
    server.close();
    await once(server, "close");
  }
});

test("reports an actionable error when Blob storage denies a private upload", async () => {
  const server = createServer((request, response) => {
    request.resume();
    response.writeHead(403, { "content-type": "application/json" });
    response.end(
      JSON.stringify({
        error: {
          code: "forbidden",
          message: "Access denied",
        },
      }),
    );
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;

  process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_teststore_secret";
  process.env.VERCEL_BLOB_API_URL = `http://127.0.0.1:${port}`;

  try {
    const file = new File([PNG_SIGNATURE], "cover.png", { type: "image/png" });
    await assert.rejects(
      () => saveImageFile(file),
      (error: unknown) =>
        error instanceof MediaUploadError &&
        /Private store/.test(error.message),
    );
  } finally {
    delete process.env.BLOB_READ_WRITE_TOKEN;
    delete process.env.VERCEL_BLOB_API_URL;
    server.close();
    await once(server, "close");
  }
});

test("reports that a Private Blob store is required when a public store rejects private access", async () => {
  const server = createServer((request, response) => {
    request.resume();
    response.writeHead(400, { "content-type": "application/json" });
    response.end(
      JSON.stringify({
        error: {
          code: "bad_request",
          message: "Private access is not allowed for public stores",
        },
      }),
    );
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;

  process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_teststore_secret";
  process.env.VERCEL_BLOB_API_URL = `http://127.0.0.1:${port}`;

  try {
    const file = new File([PNG_SIGNATURE], "cover.png", { type: "image/png" });
    await assert.rejects(
      () => saveImageFile(file),
      (error: unknown) =>
        error instanceof MediaUploadError &&
        /Private Vercel Blob store/.test(error.message),
    );
  } finally {
    delete process.env.BLOB_READ_WRITE_TOKEN;
    delete process.env.VERCEL_BLOB_API_URL;
    server.close();
    await once(server, "close");
  }
});

test("retries with the read-write token when OIDC auth is rejected", async () => {
  const oidcToken = `eyJhbGciOiJub25lIn0.${Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }),
  ).toString("base64url")}.signature`;
  const readWriteToken = "vercel_blob_rw_tokstore_secret";
  const seenAuthorizations: string[] = [];
  const seenStores: string[] = [];

  const server = createServer((request, response) => {
    const authorization = String(request.headers.authorization ?? "");
    seenAuthorizations.push(authorization);
    seenStores.push(String(request.headers["x-vercel-blob-store-id"] ?? ""));
    request.resume();

    if (authorization === `Bearer ${oidcToken}`) {
      response.writeHead(403, { "content-type": "application/json" });
      response.end(
        JSON.stringify({
          error: { code: "forbidden", message: "Access denied" },
        }),
      );
      return;
    }

    response.writeHead(200, { "content-type": "application/json" });
    response.end(
      JSON.stringify({
        url: "https://tokstore.private.blob.vercel-storage.com/2026/12/cover.png",
        downloadUrl:
          "https://tokstore.private.blob.vercel-storage.com/2026/12/cover.png?download=1",
        pathname: "2026/12/cover.png",
        contentType: "image/png",
        contentDisposition: "inline; filename=\"cover.png\"",
        etag: "etag-1",
      }),
    );
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;

  process.env.BLOB_STORE_ID = "store_oidcstore";
  process.env.VERCEL_OIDC_TOKEN = oidcToken;
  process.env.BLOB_READ_WRITE_TOKEN = readWriteToken;
  process.env.VERCEL_BLOB_API_URL = `http://127.0.0.1:${port}`;

  try {
    const file = new File([PNG_SIGNATURE], "cover.png", { type: "image/png" });
    const stored = await saveImageFile(file);

    assert.equal(stored.mimeType, "image/png");
    assert.deepEqual(seenAuthorizations, [
      `Bearer ${oidcToken}`,
      `Bearer ${readWriteToken}`,
    ]);
    assert.deepEqual(seenStores, ["oidcstore", "tokstore"]);
  } finally {
    delete process.env.BLOB_STORE_ID;
    delete process.env.VERCEL_OIDC_TOKEN;
    delete process.env.BLOB_READ_WRITE_TOKEN;
    delete process.env.VERCEL_BLOB_API_URL;
    server.close();
    await once(server, "close");
  }
});
