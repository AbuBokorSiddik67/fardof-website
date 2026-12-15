import { z } from "zod";

import { emptyStringToUndefined } from "@/lib/validation/text";
import { slugSchema } from "@/lib/validation/slugs";

const optionalText = (max: number) =>
  z.preprocess(emptyStringToUndefined, z.string().trim().max(max).optional());

export const serviceCreateSchema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: slugSchema,
  summary: z.string().trim().min(10).max(300),
  description: z.string().trim().min(20).max(20_000),
  icon: optionalText(80),
  sortOrder: z.number().int().min(0).max(10_000).default(0),
  seoTitle: optionalText(70),
  seoDescription: optionalText(160),
});

export const serviceUpdateSchema = serviceCreateSchema.partial();

export type ServiceCreateInput = z.infer<typeof serviceCreateSchema>;
export type ServiceUpdateInput = z.infer<typeof serviceUpdateSchema>;
