import Image from "next/image";

import { publicMediaPath } from "@/lib/media/public-url";
import { isSafeExternalUrl } from "@/lib/validation/urls";
import type { PublicProjectImage } from "@/modules/portfolio/domain/project";

interface ProjectCoverProps {
  image: PublicProjectImage | null;
  title: string;
  /**
   * When no cover image exists, a valid live demo URL is shown as a safe
   * external link card in the cover slot. The demo site is never embedded in
   * an iframe.
   */
  liveDemoUrl?: string | null;
  className?: string;
  sizes?: string;
  priority?: boolean;
  zoomOnHover?: boolean;
}

function initials(title: string): string {
  return title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

function liveDemoHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

function LiveDemoCover({
  title,
  liveDemoUrl,
  className,
}: {
  title: string;
  liveDemoUrl: string;
  className: string;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 overflow-hidden rounded-lg border border-brand-border bg-gradient-to-br from-brand-soft via-white to-slate-50 p-4 text-center sm:gap-4 sm:p-6 ${className}`}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-brand-hover">
        Live project
      </p>
      <p className="text-base font-bold text-slate-900 sm:text-lg">{title}</p>
      <p className="max-w-full truncate text-xs text-slate-500">
        {liveDemoHost(liveDemoUrl)}
      </p>
      <a
        href={liveDemoUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:bg-brand-dark"
      >
        Visit live site
        <span aria-hidden="true">&nearr;</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}

/**
 * Renders a project cover when a media asset exists. When no cover image is
 * present, a safe live demo URL is shown as an external link card in the same
 * slot; otherwise a neutral decorative placeholder is used instead of
 * inventing a screenshot.
 */
export function ProjectCover({
  image,
  title,
  liveDemoUrl,
  className = "",
  sizes = "100vw",
  priority = false,
  zoomOnHover = false,
}: ProjectCoverProps) {
  const source = image ? publicMediaPath(image.media.storageKey) : null;
  const safeLiveDemoUrl =
    liveDemoUrl && isSafeExternalUrl(liveDemoUrl) ? liveDemoUrl : null;

  if (!source && safeLiveDemoUrl) {
    return (
      <LiveDemoCover
        title={title}
        liveDemoUrl={safeLiveDemoUrl}
        className={className}
      />
    );
  }

  if (!source) {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-slate-100 via-white to-brand-soft ${className}`}
      >
        <span className="text-3xl font-bold tracking-widest text-slate-300">
          {initials(title)}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-slate-100 ${className}`}
    >
      <Image
        src={source}
        alt={image?.altText ?? ""}
        fill
        priority={priority}
        sizes={sizes}
        className={`object-cover ${
          zoomOnHover
            ? "transition-[scale] duration-300 ease-[var(--ease-out)] motion-safe:group-hover/card:scale-[1.02]"
            : ""
        }`.trim()}
      />
    </div>
  );
}
