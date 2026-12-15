import { z } from "zod";

import { emptyStringToUndefined } from "@/lib/validation/text";
import { slugSchema } from "@/lib/validation/slugs";
import { optionalSafeExternalUrlSchema } from "@/lib/validation/urls";
import { PROJECT_TYPES } from "@/modules/portfolio/domain/project-type";

const optionalText = (max: number) =>
  z.preprocess(
    emptyStringToUndefined,
    z.string().trim().max(max).optional(),
  );

const idSchema = z.string().trim().min(1).max(64);

const featureSchema = z.string().trim().min(1).max(200);

export const projectCreateSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: slugSchema,
  projectType: z.enum(PROJECT_TYPES),
  summary: z.string().trim().min(10).max(500),
  overview: z.string().trim().min(20).max(20_000),
  challenge: optionalText(20_000),
  solution: optionalText(20_000),
  features: z.array(featureSchema).max(20).default([]),
  outcome: optionalText(20_000),
  clientName: optionalText(160),
  clientDisclosureApproved: z.boolean().default(false),
  liveDemoUrl: optionalSafeExternalUrlSchema,
  repositoryUrl: optionalSafeExternalUrlSchema,
  categoryIds: z.array(idSchema).min(1).max(6),
  technologyIds: z.array(idSchema).max(20).default([]),
  isFeatured: z.boolean().default(false),
  seoTitle: optionalText(70),
  seoDescription: optionalText(160),
});

export const projectUpdateSchema = projectCreateSchema.partial();

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
