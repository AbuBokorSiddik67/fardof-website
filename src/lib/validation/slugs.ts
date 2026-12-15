import { z } from "zod";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * URL-safe slug: lowercase alphanumerics separated by single hyphens.
 * Input is trimmed and lowercased before validation so pasted values with
 * surrounding whitespace or capitals can be normalized safely.
 */
export const slugSchema = z
  .string()
  .trim()
  .transform((value) => value.toLowerCase())
  .pipe(
    z
      .string()
      .min(1, "Slug is required")
      .max(120, "Slug must be 120 characters or fewer")
      .regex(
        SLUG_PATTERN,
        "Slug may contain only lowercase letters, numbers, and single hyphens",
      ),
  );
