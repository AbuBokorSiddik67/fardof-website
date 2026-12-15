import { z } from "zod";

import { INQUIRY_STATUSES } from "@/modules/inquiries/domain/inquiry";

export const adminInquiryListQuerySchema = z.object({
  status: z.enum(INQUIRY_STATUSES).optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const inquiryStatusUpdateSchema = z.object({
  id: z.string().trim().min(1).max(64),
  status: z.enum(INQUIRY_STATUSES),
});
