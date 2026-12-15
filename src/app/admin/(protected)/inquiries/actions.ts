"use server";

import { z } from "zod";

import { logServerError } from "@/lib/api/http";
import { formString } from "@/lib/validation/form-data";
import {
  AuthenticationError,
  AuthorizationError,
} from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { requireApiPermission } from "@/modules/auth/application/current-actor";
import {
  changeInquiryStatus,
  InquiryNotFoundError,
} from "@/modules/inquiries/application/admin-inquiry-use-cases";
import { revalidateInquiryContent } from "@/modules/shared/application/revalidate-paths";
import {
  actionError,
  actionSuccess,
  type AdminActionState,
} from "@/modules/shared/application/action-state";

export async function inquiryStatusAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireApiPermission(PERMISSIONS.INQUIRY_UPDATE);
    await changeInquiryStatus(actor, {
      id: formString(formData, "id"),
      status: formString(formData, "status"),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return actionError("Choose a valid inquiry status.");
    }

    if (error instanceof InquiryNotFoundError) {
      return actionError(error.message);
    }

    if (error instanceof AuthenticationError) {
      return actionError("Your session has expired. Sign in again.");
    }

    if (error instanceof AuthorizationError) {
      return actionError("You do not have permission to perform this action.");
    }

    logServerError("admin-inquiry", error);
    return actionError("The inquiry status could not be updated.");
  }

  revalidateInquiryContent();
  return actionSuccess("Inquiry status updated.");
}
