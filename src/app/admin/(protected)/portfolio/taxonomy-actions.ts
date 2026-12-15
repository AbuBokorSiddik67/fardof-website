"use server";

import { z } from "zod";

import { logServerError } from "@/lib/api/http";
import {
  formNumber,
  formOptionalString,
  formString,
} from "@/lib/validation/form-data";
import {
  AuthenticationError,
  AuthorizationError,
} from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { requireApiPermission } from "@/modules/auth/application/current-actor";
import {
  createAdminCategory,
  createAdminTechnology,
  TaxonomyNotFoundError,
  TaxonomySlugConflictError,
  updateAdminCategory,
  updateAdminTechnology,
} from "@/modules/portfolio/application/admin-taxonomy-use-cases";
import { revalidateTaxonomyContent } from "@/modules/shared/application/revalidate-paths";
import {
  actionError,
  actionSuccess,
  zodFieldErrors,
  type AdminActionState,
} from "@/modules/shared/application/action-state";

function taxonomyFailure(error: unknown): AdminActionState {
  if (error instanceof z.ZodError) {
    return actionError(
      "Please check the submitted details.",
      zodFieldErrors(error),
    );
  }

  if (error instanceof TaxonomySlugConflictError) {
    return actionError(error.message, { slug: [error.message] });
  }

  if (error instanceof TaxonomyNotFoundError) {
    return actionError(error.message);
  }

  if (error instanceof AuthenticationError) {
    return actionError("Your session has expired. Sign in again.");
  }

  if (error instanceof AuthorizationError) {
    return actionError("You do not have permission to perform this action.");
  }

  logServerError("admin-taxonomy", error);
  return actionError("The item could not be saved. Please try again.");
}

function readCategoryInput(formData: FormData) {
  return {
    name: formString(formData, "name"),
    slug: formString(formData, "slug"),
    description: formOptionalString(formData, "description"),
    sortOrder: formNumber(formData, "sortOrder") ?? 0,
  };
}

function readTechnologyInput(formData: FormData) {
  return {
    name: formString(formData, "name"),
    slug: formString(formData, "slug"),
    websiteUrl: formOptionalString(formData, "websiteUrl"),
    icon: formOptionalString(formData, "icon"),
  };
}

export async function createCategoryAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireApiPermission(PERMISSIONS.PORTFOLIO_CATEGORY_CREATE);
    await createAdminCategory(actor, readCategoryInput(formData));
  } catch (error) {
    return taxonomyFailure(error);
  }

  revalidateTaxonomyContent();
  return actionSuccess("Category created.");
}

export async function updateCategoryAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireApiPermission(PERMISSIONS.PORTFOLIO_CATEGORY_UPDATE);
    await updateAdminCategory(actor, {
      id: formString(formData, "id"),
      ...readCategoryInput(formData),
    });
  } catch (error) {
    return taxonomyFailure(error);
  }

  revalidateTaxonomyContent();
  return actionSuccess("Category saved.");
}

export async function createTechnologyAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireApiPermission(
      PERMISSIONS.PORTFOLIO_TECHNOLOGY_CREATE,
    );
    await createAdminTechnology(actor, readTechnologyInput(formData));
  } catch (error) {
    return taxonomyFailure(error);
  }

  revalidateTaxonomyContent();
  return actionSuccess("Technology tag created.");
}

export async function updateTechnologyAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireApiPermission(
      PERMISSIONS.PORTFOLIO_TECHNOLOGY_UPDATE,
    );
    await updateAdminTechnology(actor, {
      id: formString(formData, "id"),
      ...readTechnologyInput(formData),
    });
  } catch (error) {
    return taxonomyFailure(error);
  }

  revalidateTaxonomyContent();
  return actionSuccess("Technology tag saved.");
}
