import { z } from "zod";

/**
 * Shared result shape returned by admin Server Actions and consumed by form
 * client components. Only safe, user-facing messages are included; internal
 * errors are logged server-side.
 */
export interface AdminActionState {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[]>;
}

export const INITIAL_ADMIN_ACTION_STATE: AdminActionState = {
  status: "idle",
};

export function actionError(
  message: string,
  fieldErrors?: Record<string, string[]>,
): AdminActionState {
  return {
    status: "error",
    message,
    ...(fieldErrors ? { fieldErrors } : {}),
  };
}

export function actionSuccess(message: string): AdminActionState {
  return { status: "success", message };
}

export function zodFieldErrors(error: z.ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }

  return fieldErrors;
}
