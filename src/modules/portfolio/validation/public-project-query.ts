import { z } from "zod";

import { slugSchema } from "@/lib/validation/slugs";

const optionalBoolean = z.preprocess((value) => {
  if (value === "true" || value === true) {
    return true;
  }
  if (value === "false" || value === false) {
    return false;
  }
  return value;
}, z.boolean().optional());

export const publicProjectListQuerySchema = z.object({
  category: slugSchema.optional(),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  limit: z.coerce.number().int().min(1).max(24).default(12),
  featured: optionalBoolean,
});

export const publicProjectSlugParamsSchema = z.object({
  slug: slugSchema,
});

export type PublicProjectListQuery = z.infer<
  typeof publicProjectListQuerySchema
>;
