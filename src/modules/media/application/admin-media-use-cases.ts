import { z } from "zod";

import { logServerError } from "@/lib/api/http";
import { prisma } from "@/lib/db";
import { removeImageFile, saveImageFile } from "@/lib/media/storage";
import type { AccessActor } from "@/modules/auth/domain/authorization";
import { requirePermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { recordAuditEvent } from "@/modules/audit/application/record-audit-event";
import type { AdminMediaListResult } from "@/modules/media/domain/media";
import {
  countMediaAssetUsage,
  createMediaAssetRecord,
  deleteMediaAssetRecord,
  findAdminMediaAssets,
  findMediaAssetById,
  findMediaOptions,
  updateMediaAltTextRecord,
  type MediaOption,
} from "@/modules/media/infrastructure/media-repository";
import { adminMediaListQuerySchema } from "@/modules/media/validation/admin-media";

const altTextSchema = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().max(250).optional(),
);

export class MediaNotFoundError extends Error {
  constructor() {
    super("The media asset could not be found.");
    this.name = "MediaNotFoundError";
  }
}

export class MediaInUseError extends Error {
  constructor() {
    super("This media asset is used by portfolio content and cannot be deleted.");
    this.name = "MediaInUseError";
  }
}

export class MediaValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MediaValidationError";
  }
}

export async function listAdminMedia(
  actor: AccessActor,
  input: unknown,
): Promise<AdminMediaListResult> {
  requirePermission(actor, PERMISSIONS.MEDIA_READ);
  const query = adminMediaListQuerySchema.parse(input);

  return findAdminMediaAssets({
    query: query.q,
    page: query.page,
    limit: query.limit,
  });
}

export async function listAdminMediaOptions(
  actor: AccessActor,
): Promise<MediaOption[]> {
  requirePermission(actor, PERMISSIONS.MEDIA_READ);
  return findMediaOptions();
}

export async function uploadAdminMedia(
  actor: AccessActor,
  file: File,
  altTextInput: unknown,
): Promise<{ id: string; storageKey: string }> {
  requirePermission(actor, PERMISSIONS.MEDIA_UPLOAD);
  const altText = altTextSchema.parse(altTextInput);
  const stored = await saveImageFile(file);

  try {
    return await prisma.$transaction(async (transaction) => {
      const media = await createMediaAssetRecord(
        {
          storageKey: stored.storageKey,
          originalFilename: stored.originalFilename,
          mimeType: stored.mimeType,
          byteSize: stored.byteSize,
          altText,
          uploaderId: actor.id,
        },
        transaction,
      );

      await recordAuditEvent(
        {
          action: "MEDIA_UPLOADED",
          entityType: "MediaAsset",
          entityId: media.id,
          actorId: actor.id,
          metadata: {
            mimeType: stored.mimeType,
            byteSize: stored.byteSize,
          },
        },
        transaction,
      );

      return media;
    });
  } catch (error) {
    await removeImageFile(stored.storageKey).catch((cleanupError) => {
      logServerError("media-upload-cleanup", cleanupError);
    });
    throw error;
  }
}

export async function updateAdminMediaAltText(
  actor: AccessActor,
  id: string,
  altTextInput: unknown,
): Promise<{ id: string; altText: string | null }> {
  requirePermission(actor, PERMISSIONS.MEDIA_UPLOAD);
  const altText = altTextSchema.parse(altTextInput);
  const media = await findMediaAssetById(id);

  if (!media) {
    throw new MediaNotFoundError();
  }

  return prisma.$transaction(async (transaction) => {
    const updated = await updateMediaAltTextRecord(id, altText ?? null, transaction);

    await recordAuditEvent(
      {
        action: "MEDIA_UPDATED",
        entityType: "MediaAsset",
        entityId: updated.id,
        actorId: actor.id,
        metadata: { altTextUpdated: true },
      },
      transaction,
    );

    return updated;
  });
}

export async function deleteAdminMedia(
  actor: AccessActor,
  id: string,
): Promise<{ id: string }> {
  requirePermission(actor, PERMISSIONS.MEDIA_DELETE);
  const media = await findMediaAssetById(id);

  if (!media) {
    throw new MediaNotFoundError();
  }

  const usage = await countMediaAssetUsage(id);

  if (usage > 0) {
    throw new MediaInUseError();
  }

  await prisma.$transaction(async (transaction) => {
    await deleteMediaAssetRecord(id, transaction);

    await recordAuditEvent(
      {
        action: "MEDIA_DELETED",
        entityType: "MediaAsset",
        entityId: id,
        actorId: actor.id,
        metadata: { storageKey: media.storageKey },
      },
      transaction,
    );
  });

  await removeImageFile(media.storageKey).catch((error) => {
    logServerError("media-delete-file", error);
  });

  return { id };
}
