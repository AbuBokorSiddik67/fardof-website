"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { logServerError } from "@/lib/api/http";
import {
  formNumber,
  formOptionalString,
  formString,
} from "@/lib/validation/form-data";
import {
  createAdminService,
  changeAdminServiceStatus,
  ServiceNotFoundError,
  ServiceSlugConflictError,
  updateAdminService,
} from "@/modules/services/application/admin-service-use-cases";
import {
  AuthenticationError,
  AuthorizationError,
} from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { requireApiPermission } from "@/modules/auth/application/current-actor";
import { revalidateServiceContent } from "@/modules/shared/application/revalidate-paths";
import {
  actionError,
  actionSuccess,
  zodFieldErrors,
  type AdminActionState,
} from "@/modules/shared/application/action-state";

function readServiceInput(formData: FormData) {
  return {
    title: formString(formData, "title"),
    slug: formString(formData, "slug"),
    summary: formString(formData, "summary"),
    description: formString(formData, "description"),
    icon: formOptionalString(formData, "icon"),
    sortOrder: formNumber(formData, "sortOrder") ?? 0,
    seoTitle: formOptionalString(formData, "seoTitle"),
    seoDescription: formOptionalString(formData, "seoDescription"),
  };
}

function serviceFailure(error: unknown): AdminActionState {
  if (error instanceof z.ZodError) {
    return actionError(
      "Please check the submitted service details.",
      zodFieldErrors(error),
    );
  }

  if (error instanceof ServiceSlugConflictError) {
    return actionError(error.message, { slug: [error.message] });
  }

  if (error instanceof ServiceNotFoundError) {
    return actionError(error.message);
  }

  if (error instanceof AuthenticationError) {
    return actionError("Your session has expired. Sign in again.");
  }

  if (error instanceof AuthorizationError) {
    return actionError("You do not have permission to perform this action.");
  }

  logServerError("admin-service", error);
  return actionError("The service could not be saved. Please try again.");
}

export async function createServiceAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  let service: { id: string };

  try {
    const actor = await requireApiPermission(PERMISSIONS.SERVICE_CREATE);
    service = await createAdminService(actor, readServiceInput(formData));
  } catch (error) {
    return serviceFailure(error);
  }

  revalidateServiceContent();
  redirect(`/admin/services/${service.id}/edit`);
}

export async function updateServiceAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const id = formString(formData, "id");

  try {
    const actor = await requireApiPermission(PERMISSIONS.SERVICE_UPDATE);
    await updateAdminService(actor, id, readServiceInput(formData));
  } catch (error) {
    return serviceFailure(error);
  }

  revalidateServiceContent();
  return actionSuccess("Service saved.");
}

export async function serviceStatusAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const action = formString(formData, "action");

  try {
    const actor = await requireApiPermission(
      action === "archive"
        ? PERMISSIONS.SERVICE_ARCHIVE
        : PERMISSIONS.SERVICE_PUBLISH,
    );
    await changeAdminServiceStatus(actor, {
      id: formString(formData, "id"),
      action,
    });
  } catch (error) {
    return serviceFailure(error);
  }

  revalidateServiceContent();
  return actionSuccess("Service status updated.");
}
