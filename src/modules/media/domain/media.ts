export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION = 10_000;

export function isAllowedImageMimeType(
  value: string,
): value is AllowedImageMimeType {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(value);
}

/**
 * Storage keys are opaque object-storage keys, never filesystem paths.
 * Reject traversal, absolute paths, and backslashes so a stored key cannot
 * escape the configured media prefix.
 */
export function isSafeStorageKey(value: string): boolean {
  return (
    value.length > 0 &&
    value.length <= 512 &&
    !value.startsWith("/") &&
    !value.includes("\\") &&
    !value.split("/").includes("..") &&
    /^[A-Za-z0-9][A-Za-z0-9/_.-]*$/.test(value)
  );
}

export interface MediaAssetSummary {
  id: string;
  storageKey: string;
  originalFilename: string;
  mimeType: string;
  byteSize: number;
  width: number | null;
  height: number | null;
  altText: string | null;
}

export interface AdminMediaAssetListItem extends MediaAssetSummary {
  createdAt: Date;
  usageCount: number;
}

export interface AdminMediaListResult {
  items: AdminMediaAssetListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
