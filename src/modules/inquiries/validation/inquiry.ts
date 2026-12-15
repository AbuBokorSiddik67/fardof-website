import { z } from "zod";

import { emptyStringToUndefined } from "@/lib/validation/text";

const optionalText = (max: number) =>
  z.preprocess(emptyStringToUndefined, z.string().trim().max(max).optional());

export const inquirySubmissionSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Enter a valid email address")),
  company: optionalText(150),
  serviceId: z.preprocess(
    emptyStringToUndefined,
    z.string().trim().min(1).max(64).optional(),
  ),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(5_000),
});

export type InquirySubmission = z.infer<typeof inquirySubmissionSchema>;
