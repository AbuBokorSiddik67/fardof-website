import { z } from "zod";

import { emptyStringToUndefined } from "@/lib/validation/text";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  isSafeStorageKey,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_DIMENSION,
} from "@/modules/media/domain/media";

const filenameSchema = z
  .string()
  .trim()
  .min(1)
  .max(255)
  .refine(
    (value) =>
      !value.includes("/") && !value.includes("\\") && !value.includes(".."),
    "Filename must not contain path segments",
  );

export const mediaAssetMetadataSchema = z.object({
  storageKey: z
    .string()
    .trim()
    .min(1)
    .max(512)
    .refine(isSafeStorageKey, "Storage key is not a safe object key"),
  originalFilename: filenameSchema,
  mimeType: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  byteSize: z.number().int().positive().max(MAX_IMAGE_BYTES),
  width: z.number().int().positive().max(MAX_IMAGE_DIMENSION).optional(),
  height: z.number().int().positive().max(MAX_IMAGE_DIMENSION).optional(),
  altText: z.preprocess(
    emptyStringToUndefined,
    z.string().trim().max(250).optional(),
  ),
});

export type MediaAssetMetadata = z.infer<typeof mediaAssetMetadataSchema>;
