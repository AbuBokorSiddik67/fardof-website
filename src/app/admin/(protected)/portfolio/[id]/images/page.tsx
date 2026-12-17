import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  moveProjectImageAction,
  removeProjectImageAction,
} from "@/app/admin/(protected)/portfolio/actions";
import { AdminActionForm } from "@/components/admin/AdminActionForm";
import {
  ContentStatusBadge,
  PageHeader,
} from "@/components/admin/display";
import { MediaThumbnail } from "@/components/admin/MediaThumbnail";
import {
  ProjectImageAddForm,
  ProjectImageEditForm,
  ProjectImageUploadForm,
} from "@/components/admin/ProjectImageForms";
import { Badge, Card } from "@/components/ui";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { hasPermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { getAdminProject } from "@/modules/portfolio/application/admin-project-use-cases";
import { listAdminMediaOptions } from "@/modules/media/application/admin-media-use-cases";

export const metadata: Metadata = {
  title: "Project images | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

interface ProjectImagesPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectImagesPage({
  params,
}: ProjectImagesPageProps) {
  await connection();
  const { id } = await params;
  const actor = await requireAdminPagePermission(PERMISSIONS.PORTFOLIO_UPDATE);
  const [project, media] = await Promise.all([
    getAdminProject(actor, id),
    listAdminMediaOptions(actor),
  ]);

  if (!project) {
    notFound();
  }

  const canUploadMedia = hasPermission(actor, PERMISSIONS.MEDIA_UPLOAD);
  const hasCover = project.images.some((image) => image.isCover);

  return (
    <div>
      <PageHeader
        title={`Images — ${project.title}`}
        description="Add gallery images, set descriptive alt text, choose the cover, and reorder them. The gallery order here is the order visitors see."
      >
        <Link
          href={`/admin/portfolio/${project.id}/edit`}
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Back to project
        </Link>
        <Link
          href="/admin/media"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Media library
        </Link>
      </PageHeader>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <ContentStatusBadge status={project.status} />
        <span className="text-xs text-slate-500">
          {project.images.length} image{project.images.length === 1 ? "" : "s"}
        </span>
        {!project.images.some((image) => image.isCover) && (
          <Badge variant="amber">No cover selected</Badge>
        )}
      </div>

      <Card className="mb-8 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Add an image</h2>
          <p className="mt-1 text-sm text-slate-600">
            {canUploadMedia
              ? "Upload a new image directly to this project, or add an image that already exists in the media library."
              : "Choose an uploaded media asset from the media library."}
          </p>
        </div>

        {canUploadMedia && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Upload a new image
            </h3>
            <ProjectImageUploadForm
              projectId={project.id}
              hasCover={hasCover}
            />
          </div>
        )}

        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-900">
            Add from media library
          </h3>
          {media.length === 0 ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              No media assets exist yet.{" "}
              {canUploadMedia ? (
                "Upload an image above or in the media library before adding it to this project."
              ) : (
                <>
                  <Link href="/admin/media" className="font-semibold underline">
                    View the media library
                  </Link>{" "}
                  or ask an administrator to upload an image.
                </>
              )}
            </p>
          ) : (
            <ProjectImageAddForm
              projectId={project.id}
              media={media}
              hasCover={hasCover}
            />
          )}
        </div>
      </Card>

      <section aria-labelledby="project-images-heading">
        <h2
          id="project-images-heading"
          className="mb-3 text-lg font-bold text-slate-900"
        >
          Gallery images
        </h2>

        {project.images.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-600">
            This project has no images. At least one cover image with alt text is
            required before publishing.
          </p>
        ) : (
          <ol className="space-y-4">
            {project.images.map((image, index) => (
              <li key={image.id}>
                <Card>
                  <div className="flex flex-col gap-5 lg:flex-row">
                    <div className="flex shrink-0 items-start gap-3">
                      <span className="mt-1 w-6 text-right text-xs font-semibold text-slate-400">
                        {index + 1}
                      </span>
                      <MediaThumbnail
                        storageKey={image.media.storageKey}
                        alt={image.altText}
                        className="h-28 w-44"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        {image.isCover ? (
                          <Badge variant="green">Cover image</Badge>
                        ) : (
                          <Badge variant="slate">Gallery</Badge>
                        )}
                        <span className="text-xs text-slate-500">
                          {image.media.originalFilename}
                        </span>
                      </div>

                      <ProjectImageEditForm projectId={project.id} image={image} />
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <AdminActionForm
                        action={moveProjectImageAction}
                        hiddenFields={{
                          projectId: project.id,
                          imageId: image.id,
                          direction: "up",
                        }}
                        label="Move up"
                        pendingLabel="Moving…"
                        variant="outline"
                        size="sm"
                      />
                      <AdminActionForm
                        action={moveProjectImageAction}
                        hiddenFields={{
                          projectId: project.id,
                          imageId: image.id,
                          direction: "down",
                        }}
                        label="Move down"
                        pendingLabel="Moving…"
                        variant="outline"
                        size="sm"
                      />
                      <AdminActionForm
                        action={removeProjectImageAction}
                        hiddenFields={{
                          projectId: project.id,
                          imageId: image.id,
                        }}
                        label="Remove"
                        pendingLabel="Removing…"
                        variant="ghost"
                        size="sm"
                        confirmMessage="Remove this image from the project? The media asset itself is kept in the library."
                      />
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
