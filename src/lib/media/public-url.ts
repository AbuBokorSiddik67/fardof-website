import { isSafeStorageKey } from "@/modules/media/domain/media";

/**
 * Media assets store an opaque object key, never a URL or filesystem path.
 * Until object storage is wired up (media upload is a later phase), public
 * files are served from the read-only `/media` directory using the same safe
 * key. Invalid keys return null so a bad database row never becomes an
 * arbitrary URL on the public site.
 */
export function publicMediaPath(storageKey: string): string | null {
  if (!isSafeStorageKey(storageKey)) {
    return null;
  }

  return `/media/${storageKey}`;
}
