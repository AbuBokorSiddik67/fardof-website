import { z } from "zod";

import { emptyStringToUndefined } from "@/lib/validation/text";
import { slugSchema } from "@/lib/validation/slugs";
import { optionalSafeExternalUrlSchema } from "@/lib/validation/urls";
import { PROJECT_TYPES } from "@/modules/portfolio/domain/project-type";
import { CONTENT_STATUSES } from "@/modules/shared/domain/content-status";

const idSchema = z.string().trim().min(1).max(64);

const optionalText = (max: number) =>
  z.preprocess(emptyStringToUndefined, z.string().trim().max(max).optional());

export const adminProjectListQuerySchema = z.object({
  status: z.enum(CONTENT_STATUSES).optional(),
  projectType: z.enum(PROJECT_TYPES).optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const projectStatusActionSchema = z.object({
  id: idSchema,
  action: z.enum(["publish", "unpublish", "archive", "feature", "unfeature"]),
});

export const projectImageCreateSchema = z.object({
  projectId: idSchema,
  mediaAssetId: idSchema,
  altText: z.string().trim().min(1, "Alt text is required.").max(250),
  caption: optionalText(300),
  isCover: z.boolean().default(false),
});

export const projectImageUpdateSchema = z.object({
  projectId: idSchema,
  imageId: idSchema,
  altText: z.string().trim().min(1, "Alt text is required.").max(250),
  caption: optionalText(300),
  isCover: z.boolean().default(false),
});

/**
 * Direct image upload during project create/edit or from the project images
 * page. Field names match the admin form inputs so validation errors attach to
 * the right controls.
 */
export const projectImageUploadSchema = z.object({
  imageAltText: z
    .string()
    .trim()
    .min(1, "Alt text is required for the uploaded image.")
    .max(250),
  imageCaption: optionalText(300),
  imageIsCover: z.boolean().default(false),
});

export const projectImageRemoveSchema = z.object({
  projectId: idSchema,
  imageId: idSchema,
});

export const projectImageMoveSchema = z.object({
  projectId: idSchema,
  imageId: idSchema,
  direction: z.enum(["up", "down"]),
});

export const categoryWriteSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: slugSchema,
  description: optionalText(300),
  sortOrder: z.coerce.number().int().min(0).max(10_000).default(0),
});

export const categoryUpdateSchema = categoryWriteSchema.extend({
  id: idSchema,
});

export const technologyWriteSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: slugSchema,
  websiteUrl: optionalSafeExternalUrlSchema,
  icon: optionalText(80),
});

export const technologyUpdateSchema = technologyWriteSchema.extend({
  id: idSchema,
});

export type AdminProjectListQuery = z.infer<typeof adminProjectListQuerySchema>;
export type ProjectStatusAction = z.infer<
  typeof projectStatusActionSchema
>["action"];
export type CategoryWriteInput = z.infer<typeof categoryWriteSchema>;
export type TechnologyWriteInput = z.infer<typeof technologyWriteSchema>;
