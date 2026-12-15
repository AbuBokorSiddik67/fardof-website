import type { InquirySummary } from "@/modules/inquiries/domain/inquiry";
import { createInquiry } from "@/modules/inquiries/infrastructure/inquiry-repository";
import { inquirySubmissionSchema } from "@/modules/inquiries/validation/inquiry";
import { findPublishedServiceById } from "@/modules/services/infrastructure/service-repository";

export class InvalidServiceSelectionError extends Error {
  constructor() {
    super("The selected service is not available.");
    this.name = "InvalidServiceSelectionError";
  }
}

/**
 * Application use case for a public inquiry. Authentication is not required,
 * but the transport layer applies rate limiting, body-size limits, a honeypot
 * check, and Zod validation before calling this function.
 */
export async function submitInquiry(input: unknown): Promise<InquirySummary> {
  const data = inquirySubmissionSchema.parse(input);

  if (data.serviceId) {
    const service = await findPublishedServiceById(data.serviceId);

    if (!service) {
      throw new InvalidServiceSelectionError();
    }
  }

  return createInquiry({
    name: data.name,
    email: data.email,
    company: data.company,
    subject: data.subject,
    message: data.message,
    serviceId: data.serviceId,
  });
}
