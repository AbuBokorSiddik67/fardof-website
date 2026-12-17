import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Badge, ButtonLink, Card, Container } from "@/components/ui";
import { ProjectCover } from "@/components/public/ProjectCover";
import { ProjectGallery } from "@/components/public/ProjectGallery";
import { ProseText } from "@/components/public/ProseText";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { publicMediaPath } from "@/lib/media/public-url";
import { projectTypeLabel } from "@/lib/portfolio-labels";
import { buildPageMetadata } from "@/lib/seo";
import { getPublicProjectBySlug } from "@/modules/portfolio/application/public-project-queries";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

function ProjectDetailSkeleton() {
  return (
    <LoadingRegion label="Loading project case study…">
      <Skeleton className="mb-6 h-4 w-32 rounded bg-slate-100" />
      <div className="mb-4 flex gap-2">
        <Skeleton className="h-5 w-24 rounded-full bg-slate-100" />
        <Skeleton className="h-5 w-24 rounded-full bg-slate-100" />
      </div>
      <Skeleton className="mb-4 h-10 w-3/4 rounded bg-slate-100" />
      <Skeleton className="mb-8 h-4 w-full max-w-2xl rounded bg-slate-100" />
      <Skeleton className="mb-12 aspect-[16/9] w-full rounded-xl bg-slate-100" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-48 rounded-xl bg-slate-100" />
          <Skeleton className="h-36 rounded-xl bg-slate-100" />
        </div>
        <Skeleton className="h-64 rounded-xl bg-slate-100" />
      </div>
    </LoadingRegion>
  );
}

function hasText(value: string | null): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

async function ProjectDetailContent({ params }: ProjectDetailPageProps) {
  await connection();
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const galleryImages = project.images.filter((image) =>
    project.coverImage ? !image.isCover : true,
  );

  return (
    <>
      <div className="max-w-3xl">
        <Link
          href="/portfolio"
          className="mb-6 inline-block text-sm font-semibold text-brand transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] hover:text-brand-hover focus-visible:text-brand-hover active:text-brand-dark"
        >
          &larr; Back to Portfolio
        </Link>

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
            Client: <span className="font-medium text-slate-700">{project.clientName}</span>
          </p>
        )}
      </div>

      <ProjectCover
        image={project.coverImage}
        title={project.title}
        liveDemoUrl={project.liveDemoUrl}
        className="mt-10 mb-12 aspect-[16/9] w-full"
        sizes="(min-width: 1024px) 1024px, 100vw"
        priority
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <Card className="p-8">
            <h2 className="mb-4 text-xl font-bold text-slate-900">Overview</h2>
            <ProseText
              text={project.overview}
              className="text-sm text-slate-700"
            />

            {hasText(project.challenge) && (
              <section className="mt-8" aria-labelledby="project-challenge">
                <h2
                  id="project-challenge"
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
              <section className="mt-8" aria-labelledby="project-solution">
                <h2
                  id="project-solution"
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
                Key Features & Responsibilities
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
              <ProseText
                text={project.outcome}
                className="text-sm text-brand-dark"
              />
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
              {project.categories.length > 0 && (
                <div>
                  <dt className="text-slate-500">Category</dt>
                  <dd className="font-medium text-slate-900">
                    {project.categories.map((category) => category.name).join(", ")}
                  </dd>
                </div>
              )}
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
                    className="group/link flex w-fit items-center gap-1 text-sm font-medium text-brand transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] hover:text-brand-hover hover:underline focus-visible:text-brand-hover active:text-brand-dark"
                  >
                    Visit Live Demo
                    <span
                      aria-hidden="true"
                      className="transition-[translate] duration-[var(--motion-fast)] ease-[var(--ease-out)] motion-safe:group-hover/link:translate-x-0.5 motion-safe:group-focus-visible/link:translate-x-0.5"
                    >
                      &rarr;
                    </span>
                  </a>
                )}
                {project.repositoryUrl && (
                  <a
                    href={project.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/link flex w-fit items-center gap-1 text-sm font-medium text-brand transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] hover:text-brand-hover hover:underline focus-visible:text-brand-hover active:text-brand-dark"
                  >
                    View Public Repository
                    <span
                      aria-hidden="true"
                      className="transition-[translate] duration-[var(--motion-fast)] ease-[var(--ease-out)] motion-safe:group-hover/link:translate-x-0.5 motion-safe:group-focus-visible/link:translate-x-0.5"
                    >
                      &rarr;
                    </span>
                  </a>
                )}
              </div>
            </Card>
          )}

          <div className="rounded-xl bg-slate-900 p-6 text-center text-white">
            <h2 className="mb-2 text-base font-bold">
              Need a similar solution?
            </h2>
            <p className="mb-4 text-xs text-slate-300">
              Let us help design and build your next engineering project.
            </p>
            <ButtonLink
              href="/contact"
              variant="primary"
              size="sm"
              className="w-full"
            >
              Contact Us
            </ButtonLink>
          </div>
        </div>
      </div>
    </>
  );
}

export async function generateMetadata({ params }: ProjectDetailPageProps) {
  await connection();
  const { slug } = await params;

  const project = await getPublicProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return buildPageMetadata({
    title: project.seoTitle ?? project.title,
    description: project.seoDescription ?? project.summary,
    path: `/portfolio/${project.slug}`,
    image: project.coverImage
      ? publicMediaPath(project.coverImage.media.storageKey)
      : undefined,
    type: "article",
  });
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  return (
    <div className="py-16 md:py-24">
      <Container>
        <Suspense fallback={<ProjectDetailSkeleton />}>
          <ProjectDetailContent params={params} />
        </Suspense>
      </Container>
    </div>
  );
}
