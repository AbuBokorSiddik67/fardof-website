import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  BlobAccessError,
  BlobContentTypeNotAllowedError,
  BlobError,
  BlobFileTooLargeError,
  BlobServiceNotAvailable,
  BlobServiceRateLimited,
  BlobStoreNotFoundError,
  BlobStoreSuspendedError,
  del,
  get,
  put,
} from "@vercel/blob";

import { detectImageMimeType } from "@/lib/media/image-signature";
import { reportServerError } from "@/lib/monitoring";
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

function getReadWriteToken(): string | undefined {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  return token && token !== PLACEHOLDER_BLOB_TOKEN ? token : undefined;
}

export function isBlobStorageEnabled(): boolean {
  return Boolean(getReadWriteToken() || process.env.BLOB_STORE_ID?.trim());
}

type BlobAuthOverride = { token?: string };
type BlobStorageAction = "save" | "read" | "remove";

function isBlobAuthFailure(error: unknown): boolean {
  if (error instanceof BlobAccessError || error instanceof BlobStoreNotFoundError) {
    return true;
  }

  if (error instanceof BlobError) {
    const message = error.message.toLowerCase();

    return (
      message.includes("no blob credentials") ||
      message.includes("no read-write token") ||
      message.includes("oidc") ||
      message.includes("access") ||
      message.includes("token")
    );
  }

  return false;
}

/**
 * The SDK prefers OIDC on Vercel when `BLOB_STORE_ID` is present. If the
 * project also has a static read-write token and OIDC fails (for example when
 * OIDC is not enabled for the store), retry once with the explicit token.
 */
async function runBlobOperation<T>(
  operation: (auth: BlobAuthOverride) => Promise<T>,
): Promise<T> {
  const readWriteToken = getReadWriteToken();

  try {
    return await operation({});
  } catch (error) {
    if (readWriteToken && isBlobAuthFailure(error)) {
      return operation({ token: readWriteToken });
    }

    throw error;
  }
}

/**
 * Converts SDK/storage failures into safe admin-facing errors while keeping the
 * original provider error (never secrets) in server monitoring logs.
 */
function toMediaStorageError(
  error: unknown,
  action: BlobStorageAction,
): MediaUploadError {
  if (error instanceof MediaUploadError) {
    return error;
  }

  reportServerError(error, { scope: `media-storage-${action}` });

  if (error instanceof BlobAccessError) {
    return new MediaUploadError(
      action === "save"
        ? "Media storage rejected the upload. Confirm the connected Vercel Blob store is a Private store, or that BLOB_READ_WRITE_TOKEN is valid, then redeploy."
        : "Media storage denied access to the stored file.",
    );
  }

  if (error instanceof BlobStoreNotFoundError) {
    return new MediaUploadError(
      "The connected Vercel Blob store could not be found. Reconnect the store in Vercel and redeploy.",
    );
  }

  if (error instanceof BlobStoreSuspendedError) {
    return new MediaUploadError(
      "The connected Vercel Blob store is suspended. Check the Blob store in Vercel.",
    );
  }

  if (error instanceof BlobServiceRateLimited) {
    return new MediaUploadError(
      "Media storage is receiving too many requests. Wait a moment and try again.",
    );
  }

  if (error instanceof BlobServiceNotAvailable) {
    return new MediaUploadError(
      "Media storage is temporarily unavailable. Please try again.",
    );
  }

  if (error instanceof BlobContentTypeNotAllowedError) {
    return new MediaUploadError("Media storage rejected this image type.");
  }

  if (error instanceof BlobFileTooLargeError) {
    return new MediaUploadError("Images must be 5 MB or smaller.");
  }

  if (error instanceof BlobError) {
    const message = error.message.toLowerCase();

    if (
      message.includes("no blob credentials") ||
      message.includes("no read-write token") ||
      message.includes("oidc") ||
      message.includes("blob_read_write_token") ||
      message.includes("blob_store_id")
    ) {
      return new MediaUploadError(
        "Media storage credentials are unavailable for this deployment. Connect a private Vercel Blob store and redeploy, or configure a valid BLOB_READ_WRITE_TOKEN for this environment.",
      );
    }

    if (
      message.includes("private") ||
      message.includes("public") ||
      message.includes("store")
    ) {
      return new MediaUploadError(
        "Media storage requires a Private Vercel Blob store. Reconnect a Private store to this deployment and redeploy.",
      );
    }
  }

  return new MediaUploadError(
    action === "save"
      ? "The image could not be saved to media storage. Please try again."
      : "The stored media file could not be accessed. Please try again.",
  );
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
    try {
      await runBlobOperation((auth) =>
        put(storageKey, buffer, {
          ...auth,
          access: "private",
          contentType: detected,
          addRandomSuffix: false,
          cacheControlMaxAge: 31_536_000,
        }),
      );
    } catch (error) {
      throw toMediaStorageError(error, "save");
    }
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
    try {
      const result = await runBlobOperation((auth) =>
        get(storageKey, { ...auth, access: "private" }),
      );

      if (!result || result.statusCode !== 200) {
        throw new MediaUploadError("Media file not found.");
      }

      return Buffer.from(await new Response(result.stream).arrayBuffer());
    } catch (error) {
      throw toMediaStorageError(error, "read");
    }
  }

  return readFile(resolveMediaFilePath(storageKey));
}

export async function removeImageFile(storageKey: string): Promise<void> {
  if (isBlobStorageEnabled()) {
    try {
      await runBlobOperation((auth) => del(storageKey, auth));
    } catch (error) {
      throw toMediaStorageError(error, "remove");
    }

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
