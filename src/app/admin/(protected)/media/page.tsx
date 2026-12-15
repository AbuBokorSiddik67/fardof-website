import type { Metadata } from "next";
import { connection } from "next/server";
import { deleteMediaAction } from "@/app/admin/(protected)/media/actions";
import { AdminActionForm } from "@/components/admin/AdminActionForm";
import { PageHeader, formatDateTime } from "@/components/admin/display";
import { MediaAltTextForm, MediaUploadForm } from "@/components/admin/MediaForms";
import { MediaThumbnail } from "@/components/admin/MediaThumbnail";
import { Pagination } from "@/components/admin/Pagination";
import { Badge, Card } from "@/components/ui";
import { requireAdminPagePermission } from "@/modules/auth/application/current-actor";
import { hasPermission } from "@/modules/auth/domain/authorization";
import { PERMISSIONS } from "@/modules/auth/domain/permissions";
import { listAdminMedia } from "@/modules/media/application/admin-media-use-cases";
import { adminMediaListQuerySchema } from "@/modules/media/validation/admin-media";
import {
  readSearchParamObject,
  readSingleSearchParam,
  type SearchParamsRecord,
} from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Media library | Admin CMS",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

interface MediaPageProps {
  searchParams: Promise<SearchParamsRecord>;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function AdminMediaPage({ searchParams }: MediaPageProps) {
  await connection();
  const actor = await requireAdminPagePermission(PERMISSIONS.MEDIA_READ);
  const rawParams = await searchParams;
  const params = readSearchParamObject(rawParams);
  const parsed = adminMediaListQuerySchema.safeParse({
    q: readSingleSearchParam(rawParams.q),
    page: readSingleSearchParam(rawParams.page),
    limit: readSingleSearchParam(rawParams.limit),
  });
  const query = parsed.success ? parsed.data : { page: 1, limit: 24 };
  const media = await listAdminMedia(actor, query);

  const canUpload = hasPermission(actor, PERMISSIONS.MEDIA_UPLOAD);
  const canDelete = hasPermission(actor, PERMISSIONS.MEDIA_DELETE);

  return (
    <div>
      <PageHeader
        title="Media library"
        description="Upload portfolio images. Files are validated by content signature and served through a controlled route; SVG uploads are rejected."
      />

      {canUpload && (
        <Card className="mb-8">
          <h2 className="mb-1 text-lg font-bold text-slate-900">Upload image</h2>
          <p className="mb-5 text-sm text-slate-600">
            Add a default alt text so images can be reused without losing
            accessibility context.
          </p>
          <MediaUploadForm />
        </Card>
      )}

      <form
        method="get"
        className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="q" className="mb-1 block text-xs font-medium text-slate-700">
            Search filename, alt text, or storage key
          </label>
          <input
            id="q"
            name="q"
            defaultValue={params.q ?? ""}
            maxLength={120}
            className="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
        >
          Search
        </button>
      </form>

      <p className="mb-3 text-xs text-slate-500">
        {media.total} asset{media.total === 1 ? "" : "s"}
      </p>

      {media.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-600">
          No media assets match the current filter.
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {media.items.map((asset) => (
            <li key={asset.id}>
              <Card className="flex h-full flex-col">
                <MediaThumbnail
                  storageKey={asset.storageKey}
                  alt={asset.altText ?? asset.originalFilename}
                  className="aspect-[4/3] w-full"
                />

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Badge variant={asset.usageCount > 0 ? "green" : "slate"}>
                    {asset.usageCount > 0
                      ? `Used ${asset.usageCount}×`
                      : "Unused"}
                  </Badge>
                  <span className="text-xs text-slate-500">
                    {formatBytes(asset.byteSize)} · {asset.mimeType}
                  </span>
                </div>

                <p className="mt-2 truncate text-sm font-semibold text-slate-900">
                  {asset.originalFilename}
                </p>
                <p className="text-xs text-slate-500">
                  Uploaded {formatDateTime(asset.createdAt)}
                </p>

                <div className="mt-4 flex-1">
                  {canUpload ? (
                    <MediaAltTextForm id={asset.id} altText={asset.altText} />
                  ) : (
                    <p className="text-xs text-slate-600">
                      Alt text: {asset.altText ?? "—"}
                    </p>
                  )}
                </div>

                {canDelete && (
                  <div className="mt-3 border-t border-slate-100 pt-3">
                    <AdminActionForm
                      action={deleteMediaAction}
                      hiddenFields={{ id: asset.id }}
                      label="Delete asset"
                      pendingLabel="Deleting…"
                      variant="ghost"
                      size="sm"
                      confirmMessage={
                        asset.usageCount > 0
                          ? "This asset is in use and cannot be deleted while referenced."
                          : "Delete this media asset permanently? The file is removed from storage."
                      }
                    />
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={media.page}
        totalPages={media.totalPages}
        basePath="/admin/media"
        searchParams={params}
      />
    </div>
  );
}
