import { z } from "zod";

import { emptyStringToUndefined } from "@/lib/validation/text";
import {
  AUDIT_ACTIONS,
  AUDIT_ENTITY_TYPES,
  type AuditMetadata,
} from "@/modules/audit/domain/audit";

const FORBIDDEN_METADATA_KEY =
  /password|passwd|secret|token|authorization|cookie|session|credit|ssn/i;

const metadataValueSchema = z.union([
  z.string().max(500),
  z.number(),
  z.boolean(),
  z.null(),
]);

const metadataSchema = z
  .record(z.string().min(1).max(64), metadataValueSchema)
  .refine(
    (metadata) =>
      !Object.keys(metadata).some((key) => FORBIDDEN_METADATA_KEY.test(key)),
    "Audit metadata must not contain sensitive keys",
  );

const optionalId = z.preprocess(
  emptyStringToUndefined,
  z.string().trim().min(1).max(64).optional(),
);

export const auditEventInputSchema = z
  .object({
    action: z.enum(AUDIT_ACTIONS),
    entityType: z.enum(AUDIT_ENTITY_TYPES),
    entityId: optionalId,
    actorId: optionalId,
    metadata: metadataSchema.optional(),
  })
  .strict();

export type AuditEventInput = z.infer<typeof auditEventInputSchema> & {
  metadata?: AuditMetadata;
};
