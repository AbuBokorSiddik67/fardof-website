"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { logServerError } from "@/lib/api/http";
import { MediaUploadError } from "@/lib/media/storage";
import {
  formBoolean,
  formLines,
  formOptionalString,
  formString,
  formStringArray,
} from "@/lib/validation/form-data";
import {
  AuthenticationError,
  AuthorizationError,
} from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { requireApiPermission } from "@/modules/auth/application/current-actor";
import {
  addProjectImage,
  addUploadedProjectImage,
  changeAdminProjectStatus,
  createAdminProject,
  moveProjectImage,
  ProjectImageNotFoundError,
  type ProjectImageUploadInput,
  ProjectNotFoundError,
  ProjectNotPublishableError,
  ProjectReferenceError,
  ProjectSlugConflictError,
  removeProjectImage,
  updateAdminProject,
  updateProjectImage,
} from "@/modules/portfolio/application/admin-project-use-cases";
import {
  revalidateMediaContent,
  revalidateProjectContent,
} from "@/modules/shared/application/revalidate-paths";
import {
  actionError,
  actionSuccess,
  zodFieldErrors,
  type AdminActionState,
} from "@/modules/shared/application/action-state";

function readProjectInput(formData: FormData) {
  return {
    title: formString(formData, "title"),
    slug: formString(formData, "slug"),
    projectType: formString(formData, "projectType"),
    summary: formString(formData, "summary"),
    overview: formString(formData, "overview"),
    challenge: formOptionalString(formData, "challenge"),
    solution: formOptionalString(formData, "solution"),
    features: formLines(formData, "features"),
    outcome: formOptionalString(formData, "outcome"),
    clientName: formOptionalString(formData, "clientName"),
    clientDisclosureApproved: formBoolean(
      formData,
      "clientDisclosureApproved",
    ),
    liveDemoUrl: formOptionalString(formData, "liveDemoUrl"),
    repositoryUrl: formOptionalString(formData, "repositoryUrl"),
    categoryIds: formStringArray(formData, "categoryIds"),
    technologyIds: formStringArray(formData, "technologyIds"),
    isFeatured: formBoolean(formData, "isFeatured"),
    seoTitle: formOptionalString(formData, "seoTitle"),
    seoDescription: formOptionalString(formData, "seoDescription"),
  };
}

function readProjectImageUpload(
  formData: FormData,
): ProjectImageUploadInput | undefined {
  const file = formData.get("imageFile");

  if (!(file instanceof File) || file.size === 0) {
    return undefined;
  }

  return {
    file,
    imageAltText: formString(formData, "imageAltText"),
    imageCaption: formOptionalString(formData, "imageCaption"),
    imageIsCover: formBoolean(formData, "imageIsCover"),
  };
}

function projectFailure(error: unknown): AdminActionState {
  if (error instanceof z.ZodError) {
    return actionError(
      "Please check the submitted project details.",
      zodFieldErrors(error),
    );
  }

  if (error instanceof ProjectSlugConflictError) {
    return actionError(error.message, { slug: [error.message] });
  }

  if (
    error instanceof MediaUploadError ||
    error instanceof ProjectReferenceError
  ) {
    return actionError(error.message);
  }

  if (error instanceof ProjectNotPublishableError) {
    return actionError(
      `Resolve these items before publishing: ${error.blockers.join(" ")}`,
    );
  }

  if (
    error instanceof ProjectNotFoundError ||
    error instanceof ProjectImageNotFoundError
  ) {
    return actionError(error.message);
  }

  if (error instanceof AuthenticationError) {
    return actionError("Your session has expired. Sign in again.");
  }

  if (error instanceof AuthorizationError) {
    return actionError("You do not have permission to perform this action.");
  }

  logServerError("admin-project", error);
  return actionError("The project could not be saved. Please try again.");
}

export async function createProjectAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  let project: { id: string };
  const imageUpload = readProjectImageUpload(formData);

  try {
    const actor = await requireApiPermission(PERMISSIONS.PORTFOLIO_CREATE);
    project = await createAdminProject(
      actor,
      readProjectInput(formData),
      imageUpload,
    );
  } catch (error) {
    return projectFailure(error);
  }

  revalidateProjectContent();
  if (imageUpload) {
    revalidateMediaContent();
  }
  redirect(`/admin/portfolio/${project.id}/edit`);
}

export async function updateProjectAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const id = formString(formData, "id");
  const imageUpload = readProjectImageUpload(formData);

  try {
    const actor = await requireApiPermission(PERMISSIONS.PORTFOLIO_UPDATE);
    await updateAdminProject(actor, id, readProjectInput(formData), imageUpload);
  } catch (error) {
    return projectFailure(error);
  }

  revalidateProjectContent();
  if (imageUpload) {
    revalidateMediaContent();
  }
  return actionSuccess(
    imageUpload ? "Project and image saved." : "Project saved.",
  );
}

export async function projectStatusAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const action = formString(formData, "action");
  const permission =
    action === "publish" || action === "unpublish"
      ? PERMISSIONS.PORTFOLIO_PUBLISH
      : action === "archive"
        ? PERMISSIONS.PORTFOLIO_ARCHIVE
        : PERMISSIONS.PORTFOLIO_UPDATE;

  try {
    const actor = await requireApiPermission(permission);
    await changeAdminProjectStatus(actor, {
      id: formString(formData, "id"),
      action,
    });
  } catch (error) {
    return projectFailure(error);
  }

  revalidateProjectContent();
  return actionSuccess("Project status updated.");
}

export async function addProjectImageAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireApiPermission(PERMISSIONS.PORTFOLIO_UPDATE);
    await addProjectImage(actor, {
      projectId: formString(formData, "projectId"),
      mediaAssetId: formString(formData, "mediaAssetId"),
      altText: formString(formData, "altText"),
      caption: formOptionalString(formData, "caption"),
      isCover: formBoolean(formData, "isCover"),
    });
  } catch (error) {
    return projectFailure(error);
  }

  revalidateProjectContent();
  return actionSuccess("Image added.");
}

export async function uploadProjectImageAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const imageUpload = readProjectImageUpload(formData);

  if (!imageUpload) {
    return actionError("Choose an image file to upload.", {
      imageFile: ["Choose an image file to upload."],
    });
  }

  try {
    const actor = await requireApiPermission(PERMISSIONS.PORTFOLIO_UPDATE);
    await addUploadedProjectImage(
      actor,
      formString(formData, "projectId"),
      imageUpload,
    );
  } catch (error) {
    return projectFailure(error);
  }

  revalidateProjectContent();
  revalidateMediaContent();
  return actionSuccess("Image uploaded and added to the project.");
}

export async function updateProjectImageAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireApiPermission(PERMISSIONS.PORTFOLIO_UPDATE);
    await updateProjectImage(actor, {
      projectId: formString(formData, "projectId"),
      imageId: formString(formData, "imageId"),
      altText: formString(formData, "altText"),
      caption: formOptionalString(formData, "caption"),
      isCover: formBoolean(formData, "isCover"),
    });
  } catch (error) {
    return projectFailure(error);
  }

  revalidateProjectContent();
  return actionSuccess("Image details saved.");
}

export async function removeProjectImageAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireApiPermission(PERMISSIONS.PORTFOLIO_UPDATE);
    await removeProjectImage(actor, {
      projectId: formString(formData, "projectId"),
      imageId: formString(formData, "imageId"),
    });
  } catch (error) {
    return projectFailure(error);
  }

  revalidateProjectContent();
  return actionSuccess("Image removed.");
}

export async function moveProjectImageAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    const actor = await requireApiPermission(PERMISSIONS.PORTFOLIO_UPDATE);
    await moveProjectImage(actor, {
      projectId: formString(formData, "projectId"),
      imageId: formString(formData, "imageId"),
      direction: formString(formData, "direction"),
    });
  } catch (error) {
    return projectFailure(error);
  }

  revalidateProjectContent();
  return actionSuccess("Image order updated.");
}
