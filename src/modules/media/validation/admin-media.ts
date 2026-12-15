import { z } from "zod";

export const adminMediaListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(24),
});

export const mediaAltTextSchema = z.object({
  id: z.string().trim().min(1).max(64),
  altText: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().trim().max(250).optional(),
  ),
});

export const mediaIdSchema = z.object({
  id: z.string().trim().min(1).max(64),
});
