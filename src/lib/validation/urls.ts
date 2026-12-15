import { z } from "zod";

const LOCAL_HTTP_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * Only HTTPS external links are safe for production content. Plain HTTP is
 * tolerated for local development hosts so local demos can be linked without
 * weakening the public-site rules.
 */
export function isSafeExternalUrl(value: string): boolean {
  let url: URL;

  try {
    url = new URL(value);
  } catch {
    return false;
  }

  if (url.username || url.password) {
    return false;
  }

  if (url.protocol === "https:") {
    return true;
  }

  return url.protocol === "http:" && LOCAL_HTTP_HOSTS.has(url.hostname);
}

export const safeExternalUrlSchema = z
  .string()
  .trim()
  .min(1, "URL is required")
  .max(2048, "URL must be 2048 characters or fewer")
  .refine(
    isSafeExternalUrl,
    "URL must use https (http is allowed only for localhost during development)",
  );

export const optionalSafeExternalUrlSchema = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === "" ? undefined : value,
  safeExternalUrlSchema.optional(),
);
