import { readImageFile } from "@/lib/media/storage";
import { getCurrentActor } from "@/modules/auth/application/current-actor";
import { hasPermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import {
  isAllowedImageMimeType,
  isSafeStorageKey,
} from "@/modules/media/domain/media";
import { findMediaAssetByStorageKey } from "@/modules/media/infrastructure/media-repository";

interface MediaRouteContext {
  params: Promise<{ key: string[] }>;
}

/**
 * Serves uploaded media from controlled storage. The database is the source of
 * truth for the key, MIME type, and visibility. Public visitors may access an
 * asset only while it is referenced by published portfolio content; other
 * assets require an authenticated admin with media read permission. The
 * storage key is validated before any database or filesystem access, and SVG
 * and other active content types are never served.
 */
export async function GET(
  _request: Request,
  context: MediaRouteContext,
): Promise<Response> {
  const { key } = await context.params;
  const storageKey = key.join("/");

  if (!isSafeStorageKey(storageKey)) {
    return new Response("Not found", { status: 404 });
  }

  const media = await findMediaAssetByStorageKey(storageKey);

  if (!media || !isAllowedImageMimeType(media.mimeType)) {
    return new Response("Not found", { status: 404 });
  }

  if (!media.isPublic) {
    const actor = await getCurrentActor().catch(() => null);

    if (!actor || !hasPermission(actor, PERMISSIONS.MEDIA_READ)) {
      return new Response("Not found", { status: 404 });
    }
  }

  let file: Uint8Array<ArrayBuffer>;

  try {
    const stored = await readImageFile(storageKey);
    // Copy into a plain ArrayBuffer-backed view so the runtime accepts it as a
    // Response body without a SharedArrayBuffer-compatible type.
    file = new Uint8Array(stored.byteLength);
    file.set(stored);
  } catch {
    return new Response("Not found", { status: 404 });
  }

  return new Response(file, {
    status: 200,
    headers: {
      "Content-Type": media.mimeType,
      "Content-Length": String(file.byteLength),
      "Cache-Control": media.isPublic
        ? "private, max-age=300, must-revalidate"
        : "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
    },
  });
}
