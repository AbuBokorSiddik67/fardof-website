import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ContentStatusBadge, formatDateTime } from "@/components/admin/display";
import { ProjectCover } from "@/components/public/ProjectCover";
import { ProjectGallery } from "@/components/public/ProjectGallery";
import { ProseText } from "@/components/public/ProseText";
import { Badge, Card } from "@/components/ui";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { projectTypeLabel } from "@/modules/portfolio/domain/project-type";
import { getAdminProject } from "@/modules/portfolio/application/admin-project-use-cases";

export const metadata: Metadata = {
  title: "Project preview | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

interface ProjectPreviewPageProps {
  params: Promise<{ id: string }>;
}

function hasText(value: string | null): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export default async function ProjectPreviewPage({
  params,
}: ProjectPreviewPageProps) {
  await connection();
  const { id } = await params;
  const actor = await requireAdminPagePermission(PERMISSIONS.PORTFOLIO_READ);
  const project = await getAdminProject(actor, id);

  if (!project) {
    notFound();
  }

  const coverImage = project.images.find((image) => image.isCover) ?? null;
  const galleryImages = project.images.filter((image) => image !== coverImage);

  return (
    <div>
      <div className="mb-8 rounded-xl border border-brand-border bg-brand-soft p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-hover">
              Draft preview — not visible publicly
            </p>
            <p className="mt-1 text-sm text-brand-dark">
              This preview shows exactly how the case study is stored, including
              draft and archived content. Last updated{" "}
              {formatDateTime(project.updatedAt)}.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ContentStatusBadge status={project.status} />
            <Link
              href={`/admin/portfolio/${project.id}/edit`}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
            >
              Edit project
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-3xl">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {project.categories.map((category) => (
            <Badge key={category.id} variant="brand">
              {category.name}
            </Badge>
          ))}
          <Badge variant="amber">{projectTypeLabel(project.projectType)}</Badge>
          {project.isFeatured && <Badge variant="slate">Featured</Badge>}
        </div>

        <h1 className="mb-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          {project.title}
        </h1>
        <p className="text-lg leading-relaxed text-slate-600">
          {project.summary}
        </p>
        {project.clientName && (
          <p className="mt-4 text-sm text-slate-500">
            Client:{" "}
            <span className="font-medium text-slate-700">
              {project.clientName}
            </span>
            {!project.clientDisclosureApproved && (
              <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                Disclosure not approved — never publish with this name
              </span>
            )}
          </p>
        )}
      </div>

      <ProjectCover
        image={coverImage}
        title={project.title}
        liveDemoUrl={project.liveDemoUrl}
        className="mt-10 mb-12 aspect-[16/9] w-full"
        sizes="(min-width: 1024px) 1024px, 100vw"
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <Card className="p-8">
            <h2 className="mb-4 text-xl font-bold text-slate-900">Overview</h2>
            <ProseText text={project.overview} className="text-sm text-slate-700" />

            {hasText(project.challenge) && (
              <section className="mt-8" aria-labelledby="preview-challenge">
                <h2
                  id="preview-challenge"
                  className="mb-4 text-xl font-bold text-slate-900"
                >
                  The Challenge
                </h2>
                <ProseText
                  text={project.challenge}
                  className="text-sm text-slate-700"
                />
              </section>
            )}

            {hasText(project.solution) && (
              <section className="mt-8" aria-labelledby="preview-solution">
                <h2
                  id="preview-solution"
                  className="mb-4 text-xl font-bold text-slate-900"
                >
                  Engineering Solution
                </h2>
                <ProseText
                  text={project.solution}
                  className="text-sm text-slate-700"
                />
              </section>
            )}
          </Card>

          {project.features.length > 0 && (
            <Card className="p-8">
              <h2 className="mb-4 text-xl font-bold text-slate-900">
                Key Features &amp; Responsibilities
              </h2>
              <ul className="space-y-3">
                {project.features.map((feature, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-sm text-slate-700"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {hasText(project.outcome) && (
            <Card className="border-brand-border bg-brand-soft p-8">
              <h2 className="mb-2 text-xl font-bold text-brand-dark">Outcome</h2>
              <ProseText text={project.outcome} className="text-sm text-brand-dark" />
            </Card>
          )}

          {galleryImages.length > 0 && (
            <Card className="p-8">
              <ProjectGallery
                images={galleryImages}
                projectTitle={project.title}
              />
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {project.technologies.length > 0 && (
            <Card className="p-6">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-900">
                Technology Stack
              </h2>
              <ul className="flex flex-wrap gap-2">
                {project.technologies.map((technology) => (
                  <li
                    key={technology.id}
                    className="rounded-md bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800"
                  >
                    {technology.name}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-900">
              Project Details
            </h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-slate-500">Project type</dt>
                <dd className="font-medium text-slate-900">
                  {projectTypeLabel(project.projectType)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Category</dt>
                <dd className="font-medium text-slate-900">
                  {project.categories.map((category) => category.name).join(", ") ||
                    "None assigned"}
                </dd>
              </div>
            </dl>
          </Card>

          {(project.liveDemoUrl || project.repositoryUrl) && (
            <Card className="p-6">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-900">
                Links
              </h2>
              <div className="space-y-3">
                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm font-medium text-brand hover:underline"
                  >
                    Live demo &rarr;
                  </a>
                )}
                {project.repositoryUrl && (
                  <a
                    href={project.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm font-medium text-brand hover:underline"
                  >
                    Public repository &rarr;
                  </a>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
