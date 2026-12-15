import { apiError } from "@/lib/api/http";
import {
  AuthenticationError,
  AuthorizationError,
} from "@/modules/auth/domain/authorization";

/**
 * Maps typed authorization failures to the API contract error shape. Returns
 * null for unrelated errors so callers can keep their existing error handling.
 */
export function authErrorResponse(error: unknown): Response | null {
  if (error instanceof AuthenticationError) {
    return apiError(
      "UNAUTHENTICATED",
      "Authentication is required to perform this action.",
      401,
    );
  }

  if (error instanceof AuthorizationError) {
    return apiError(
      "FORBIDDEN",
      "You do not have permission to perform this action.",
      403,
    );
  }

  return null;
}
