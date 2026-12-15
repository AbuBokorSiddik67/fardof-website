import { z } from "zod";

import { CONTENT_STATUSES } from "@/modules/shared/domain/content-status";

export const adminServiceListQuerySchema = z.object({
  status: z.enum(CONTENT_STATUSES).optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const serviceStatusActionSchema = z.object({
  id: z.string().trim().min(1).max(64),
  action: z.enum(["publish", "unpublish", "archive"]),
});

export type AdminServiceListQuery = z.infer<typeof adminServiceListQuerySchema>;
export type ServiceStatusAction = z.infer<typeof serviceStatusActionSchema>["action"];
