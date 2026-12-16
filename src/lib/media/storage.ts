import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { del, get, put } from "@vercel/blob";

import { detectImageMimeType } from "@/lib/media/image-signature";
import {
  isAllowedImageMimeType,
  isSafeStorageKey,
  MAX_IMAGE_BYTES,
  type AllowedImageMimeType,
} from "@/modules/media/domain/media";

export class MediaUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MediaUploadError";
  }
}

export interface StoredImageFile {
  storageKey: string;
  originalFilename: string;
  mimeType: AllowedImageMimeType;
  byteSize: number;
}

const MIME_EXTENSIONS: Record<AllowedImageMimeType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

/**
 * Vercel deployments use a private Blob store. Other environments fall back to
 * MEDIA_STORAGE_DIR, which must be a persistent, backed-up volume.
 */
const PLACEHOLDER_BLOB_TOKEN = "vercel_blob_rw_...";

export function isBlobStorageEnabled(): boolean {
  const readWriteToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  const hasReadWriteToken =
    Boolean(readWriteToken) && readWriteToken !== PLACEHOLDER_BLOB_TOKEN;

  return hasReadWriteToken || Boolean(process.env.BLOB_STORE_ID?.trim());
}

/**
 * Local development storage fallback. The directory is deliberately outside
 * `public/`, so files are only served through the validated route.
 */
export function getMediaRoot(): string {
  // The media root is a runtime data directory, not part of the build output.
  // Opting out of tracing prevents Next.js from bundling the whole project into
  // the deployment trace for this dynamic filesystem access.
  return path.resolve(
    /* turbopackIgnore: true */
    process.env.MEDIA_STORAGE_DIR ??
      path.join(process.cwd(), "storage", "media"),
  );
}

function sanitizeFilename(value: string): string {
  const base = path.basename(value).replace(/[^A-Za-z0-9._ -]/g, "_").trim();
  const safe = base.length > 0 ? base.slice(0, 255) : "image";
  return safe;
}

export function resolveMediaFilePath(storageKey: string): string {
  if (!isSafeStorageKey(storageKey)) {
    throw new MediaUploadError("Invalid media storage key.");
  }

  const root = getMediaRoot();
  const resolved = path.resolve(root, storageKey);
  const prefix = `${root}${path.sep}`;

  if (!resolved.startsWith(prefix)) {
    throw new MediaUploadError("Invalid media storage key.");
  }

  return resolved;
}

export async function saveImageFile(file: File): Promise<StoredImageFile> {
  if (!(file instanceof File) || file.size === 0) {
    throw new MediaUploadError("Choose an image file to upload.");
  }

  if (file.size > MAX_IMAGE_BYTES) {
    throw new MediaUploadError("Images must be 5 MB or smaller.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detected = detectImageMimeType(buffer);

  if (!detected || !isAllowedImageMimeType(detected)) {
    throw new MediaUploadError(
      "Upload a JPEG, PNG, WebP, AVIF, or GIF image.",
    );
  }

  if (file.type && file.type !== detected) {
    throw new MediaUploadError(
      "The file contents do not match the declared image type.",
    );
  }

  if (!isBlobStorageEnabled() && process.env.VERCEL === "1") {
    throw new MediaUploadError(
      "Media storage is not configured for this deployment. Connect a private Vercel Blob store.",
    );
  }

  const now = new Date();
  const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const storageKey = `${folder}/${randomUUID()}.${MIME_EXTENSIONS[detected]}`;

  if (isBlobStorageEnabled()) {
    await put(storageKey, buffer, {
      access: "private",
      contentType: detected,
      addRandomSuffix: false,
      cacheControlMaxAge: 31_536_000,
    });
  } else {
    const filePath = resolveMediaFilePath(storageKey);
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, buffer, { flag: "wx" });
  }

  return {
    storageKey,
    originalFilename: sanitizeFilename(file.name),
    mimeType: detected,
    byteSize: buffer.byteLength,
  };
}

export async function readImageFile(storageKey: string): Promise<Buffer> {
  if (isBlobStorageEnabled()) {
    const result = await get(storageKey, { access: "private" });

    if (!result || result.statusCode !== 200) {
      throw new MediaUploadError("Media file not found.");
    }

    return Buffer.from(await new Response(result.stream).arrayBuffer());
  }

  return readFile(resolveMediaFilePath(storageKey));
}

export async function removeImageFile(storageKey: string): Promise<void> {
  if (isBlobStorageEnabled()) {
    await del(storageKey);
    return;
  }

  try {
    await unlink(resolveMediaFilePath(storageKey));
  } catch (error) {
    // Missing files are already unreachable; only unexpected errors surface.
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }
}
