import { readImageFile } from "@/lib/media/storage";
import { isAllowedImageMimeType } from "@/modules/media/domain/media";
import { findMediaAssetByStorageKey } from "@/modules/media/infrastructure/media-repository";

interface MediaRouteContext {
  params: Promise<{ key: string[] }>;
}

/**
 * Serves uploaded media from controlled storage. The database is the source of
 * truth for the key and MIME type, and the storage key is re-validated before
 * any filesystem access. SVG and other active content types are never served.
 */
export async function GET(
  _request: Request,
  context: MediaRouteContext,
): Promise<Response> {
  const { key } = await context.params;
  const storageKey = key.join("/");
  const media = await findMediaAssetByStorageKey(storageKey);

  if (!media || !isAllowedImageMimeType(media.mimeType)) {
    return new Response("Not found", { status: 404 });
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
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
    },
  });
}
