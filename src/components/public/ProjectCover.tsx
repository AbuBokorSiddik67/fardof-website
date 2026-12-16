import Image from "next/image";

import { publicMediaPath } from "@/lib/media/public-url";
import type { PublicProjectImage } from "@/modules/portfolio/domain/project";

interface ProjectCoverProps {
  image: PublicProjectImage | null;
  title: string;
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

/**
 * Renders a project cover when a safe media asset exists. Otherwise shows a
 * neutral decorative placeholder rather than inventing a screenshot.
 */
export function ProjectCover({
  image,
  title,
  className = "",
  sizes = "100vw",
  priority = false,
  zoomOnHover = false,
}: ProjectCoverProps) {
  const source = image ? publicMediaPath(image.media.storageKey) : null;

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
