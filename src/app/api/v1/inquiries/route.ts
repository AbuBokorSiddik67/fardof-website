import { z } from "zod";

import {
  apiError,
  apiSuccess,
  getClientIp,
  logServerError,
  readJsonBody,
  zodErrorDetails,
} from "@/lib/api/http";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  InvalidServiceSelectionError,
  submitInquiry,
} from "@/modules/inquiries/application/submit-inquiry";
import { isHoneypotTriggered } from "@/modules/inquiries/domain/spam";

const INQUIRY_RATE_LIMIT = {
  limit: 5,
  windowMs: 10 * 60 * 1000,
} as const;

/**
 * POST /api/v1/inquiries
 *
 * Public endpoint: validated with Zod, protected by an IP rate limit, a body
 * size limit, and a honeypot field. Unexpected failures are logged server-side
 * and returned as a generic error so database details never reach the client.
 */
export async function POST(request: Request): Promise<Response> {
  const clientIp = getClientIp(request.headers);
  const rateLimit = checkRateLimit(`inquiry:${clientIp}`, INQUIRY_RATE_LIMIT);

  if (!rateLimit.allowed) {
    return apiError(
      "RATE_LIMITED",
      "Too many inquiry submissions. Please try again later.",
      429,
      undefined,
      { "Retry-After": String(rateLimit.retryAfterSeconds) },
    );
  }

  const body = await readJsonBody(request);

  if (!body.ok) {
    if (body.reason === "too_large") {
      return apiError(
        "PAYLOAD_TOO_LARGE",
        "The submitted inquiry is too large.",
        413,
      );
    }

    return apiError(
      "INVALID_REQUEST",
      "The request body must be valid JSON.",
      400,
    );
  }

  if (isHoneypotTriggered(body.value)) {
    // Do not persist obvious bot submissions, but do not reveal the control.
    return apiSuccess({ accepted: true }, { status: 201 });
  }

  try {
    const inquiry = await submitInquiry(body.value);
    return apiSuccess(inquiry, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return apiError(
        "VALIDATION_ERROR",
        "Please check the submitted information.",
        422,
        zodErrorDetails(error),
      );
    }

    if (error instanceof InvalidServiceSelectionError) {
      return apiError(
        "VALIDATION_ERROR",
        "Please check the submitted information.",
        422,
        [{ field: "serviceId", message: error.message }],
      );
    }

    logServerError("POST /api/v1/inquiries", error);
    return apiError(
      "INTERNAL_ERROR",
      "We could not save your inquiry. Please try again later.",
      500,
    );
  }
}
