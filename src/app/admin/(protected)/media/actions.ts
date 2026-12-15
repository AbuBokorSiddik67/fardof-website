"use server";

import { z } from "zod";

import { logServerError } from "@/lib/api/http";
import { formOptionalString, formString } from "@/lib/validation/form-data";
import {
  AuthenticationError,
  AuthorizationError,
} from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { requireApiPermission } from "@/modules/auth/application/current-actor";
import {
  deleteAdminMedia,
  MediaInUseError,
  MediaNotFoundError,
  MediaValidationError,
  updateAdminMediaAltText,
  uploadAdminMedia,
} from "@/modules/media/application/admin-media-use-cases";
import { MediaUploadError } from "@/lib/media/storage";
import { revalidateMediaContent } from "@/modules/shared/application/revalidate-paths";
import {
  actionError,
  actionSuccess,
  zodFieldErrors,
  type AdminActionState,
} from "@/modules/shared/application/action-state";

function mediaFailure(error: unknown): AdminActionState {
  if (error instanceof z.ZodError) {
    return actionError("Please check the submitted media details.", zodFieldErrors(error));
  }

  if (
    error instanceof MediaUploadError ||
    error instanceof MediaValidationError ||
    error instanceof MediaInUseError ||
    error instanceof MediaNotFoundError
  ) {
    return actionError(error.message);
  }

  if (error instanceof AuthenticationError) {
    return actionError("Your session has expired. Sign in again.");
  }

  if (error instanceof AuthorizationError) {
    return actionError("You do not have permission to perform this action.");
  }

  logServerError("admin-media", error);
  return actionError("The media operation could not be completed.");
}

export async function uploadMediaAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const file = formData.get("file");
  const altText = formOptionalString(formData, "altText");

  if (!(file instanceof File)) {
    return actionError("Choose an image file to upload.");
  }

  try {
    const actor = await requireApiPermission(PERMISSIONS.MEDIA_UPLOAD);
    await uploadAdminMedia(actor, file, altText);
  } catch (error) {
    return mediaFailure(error);
  }

  revalidateMediaContent();
  return actionSuccess("Image uploaded.");
}

export async function updateMediaAltTextAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireApiPermission(PERMISSIONS.MEDIA_UPLOAD);
    await updateAdminMediaAltText(
      actor,
      formString(formData, "id"),
      formOptionalString(formData, "altText"),
    );
  } catch (error) {
    return mediaFailure(error);
  }

  revalidateMediaContent();
  return actionSuccess("Alt text saved.");
}

export async function deleteMediaAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireApiPermission(PERMISSIONS.MEDIA_DELETE);
    await deleteAdminMedia(actor, formString(formData, "id"));
  } catch (error) {
    return mediaFailure(error);
  }

  revalidateMediaContent();
  return actionSuccess("Media asset deleted.");
}
