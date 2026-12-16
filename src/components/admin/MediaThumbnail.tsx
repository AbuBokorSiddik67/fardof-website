import Image from "next/image";
import { publicMediaPath } from "@/lib/media/public-url";

interface MediaThumbnailProps {
  storageKey: string;
  alt: string;
  className?: string;
}

/**
 * Admin-only thumbnail for a stored media asset. Uses the same safe media path
 * as the public site, but bypasses Next.js image optimization so the browser
 * sends the admin session cookie to the visibility-checked media route.
 */
export function MediaThumbnail({
  storageKey,
  alt,
  className = "h-16 w-24",
}: MediaThumbnailProps) {
  const source = publicMediaPath(storageKey);

  return (
    <div
      className={`relative overflow-hidden rounded-md border border-slate-200 bg-slate-100 ${className}`}
    >
      {source ? (
        <Image
          src={source}
          alt={alt}
          fill
          unoptimized
          sizes="160px"
          className="object-cover"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-[10px] font-medium uppercase tracking-wide text-slate-400">
          No image
        </span>
      )}
    </div>
  );
}
