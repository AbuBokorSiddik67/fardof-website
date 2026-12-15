import Link from "next/link";

import { Badge, Card } from "@/components/ui";
import { ProjectCover } from "@/components/public/ProjectCover";
import { projectTypeLabel } from "@/lib/portfolio-labels";
import type { PublicProjectCard as PublicProjectCardData } from "@/modules/portfolio/domain/project";

export function PublicProjectCard({ project }: { project: PublicProjectCardData }) {
  const primaryCategory = project.categories[0]?.name ?? "Portfolio";

  return (
    <Card hoverEffect className="flex h-full flex-col">
      <ProjectCover
        image={project.coverImage}
        title={project.title}
        className="mb-5 h-44 w-full"
        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
      />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge variant="slate">{primaryCategory}</Badge>
        <Badge variant="amber">{projectTypeLabel(project.projectType)}</Badge>
        {project.isFeatured && <Badge variant="brand">Featured</Badge>}
      </div>

      <h3 className="mb-2 text-lg font-bold text-slate-900">
        <Link
          href={`/portfolio/${project.slug}`}
          className="hover:text-brand-hover focus-visible:text-brand-hover"
        >
          {project.title}
        </Link>
      </h3>
      <p className="mb-4 text-sm text-slate-600">{project.summary}</p>

      {project.technologies.length > 0 && (
        <ul
          aria-label={`Technologies used in ${project.title}`}
          className="mb-4 flex flex-wrap gap-1.5"
        >
          {project.technologies.map((technology) => (
            <li
              key={technology.id}
              className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
            >
              {technology.name}
            </li>
          ))}
        </ul>
      )}

      <Link
        href={`/portfolio/${project.slug}`}
        className="mt-auto text-sm font-semibold text-brand hover:text-brand-hover"
      >
        Read case study &rarr;
      </Link>
    </Card>
  );
}
