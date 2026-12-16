import Image from "next/image";

import { publicMediaPath } from "@/lib/media/public-url";
import type { PublicProjectImage } from "@/modules/portfolio/domain/project";

interface ProjectGalleryProps {
  images: PublicProjectImage[];
  projectTitle: string;
}

/**
 * Ordered project gallery. Images are rendered in the persisted sortOrder and
 * each image carries its required alt text into a semantic figure element.
 */
export function ProjectGallery({ images, projectTitle }: ProjectGalleryProps) {
  const renderableImages = images
    .map((image) => ({ image, source: publicMediaPath(image.media.storageKey) }))
    .filter(
      (entry): entry is { image: PublicProjectImage; source: string } =>
        Boolean(entry.source),
    );

  if (renderableImages.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="project-gallery-heading">
      <h2
        id="project-gallery-heading"
        className="mb-4 text-xl font-bold text-slate-900"
      >
        Project Gallery
      </h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {renderableImages.map(({ image, source }) => (
          <figure key={image.id} className="space-y-2">
            <div className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-100">
              <Image
                src={source}
                alt={image.altText}
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-cover transition-[scale] duration-300 ease-[var(--ease-out)] motion-safe:group-hover:scale-[1.02]"
              />
            </div>
            {image.caption && (
              <figcaption className="text-xs text-slate-600">
                {image.caption}
              </figcaption>
            )}
            <span className="sr-only">
              Image from the {projectTitle} case study.
            </span>
          </figure>
        ))}
      </div>
    </section>
  );
}
