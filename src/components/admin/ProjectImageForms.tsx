"use client";

import { useActionState } from "react";

import {
  addProjectImageAction,
  updateProjectImageAction,
  uploadProjectImageAction,
} from "@/app/admin/(protected)/portfolio/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import {
  FieldError,
  inputClass,
  labelClass,
  selectClass,
  textareaClass,
} from "@/components/admin/form-controls";
import type { AdminActionState } from "@/modules/shared/application/action-state";

interface MediaOption {
  id: string;
  originalFilename: string;
  altText: string | null;
}

interface ProjectImageAddFormProps {
  projectId: string;
  media: MediaOption[];
  hasCover: boolean;
}

interface ProjectImageUploadFormProps {
  projectId: string;
  hasCover: boolean;
}

export function ProjectImageUploadForm({
  projectId,
  hasCover,
}: ProjectImageUploadFormProps) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    uploadProjectImageAction,
    { status: "idle" },
  );
  const fieldError = (name: string) => state.fieldErrors?.[name];

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="projectId" value={projectId} />

      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.message}
        </p>
      )}
      {state.status === "success" && state.message && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {state.message}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="project-image-file" className={labelClass}>
            Image file
          </label>
          <input
            id="project-image-file"
            name="imageFile"
            type="file"
            required
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            aria-describedby="project-image-file-hint"
          />
          <p id="project-image-file-hint" className="mt-1 text-xs text-slate-500">
            JPEG, PNG, WebP, AVIF, or GIF. Maximum 5 MB.
          </p>
          <FieldError id="project-image-file-error" errors={fieldError("imageFile")} />
        </div>
        <div>
          <label htmlFor="project-image-alt" className={labelClass}>
            Alt text
          </label>
          <input
            id="project-image-alt"
            name="imageAltText"
            required
            maxLength={250}
            className={inputClass}
            aria-invalid={Boolean(fieldError("imageAltText"))}
            aria-describedby={
              fieldError("imageAltText")
                ? "project-image-alt-error"
                : "project-image-alt-hint"
            }
          />
          <p id="project-image-alt-hint" className="mt-1 text-xs text-slate-500">
            Describe what the image shows. Required for accessibility.
          </p>
          <FieldError
            id="project-image-alt-error"
            errors={fieldError("imageAltText")}
          />
        </div>
      </div>

      <div>
        <label htmlFor="project-image-caption" className={labelClass}>
          Caption <span className="text-slate-400">(optional)</span>
        </label>
        <textarea
          id="project-image-caption"
          name="imageCaption"
          maxLength={300}
          className={textareaClass}
        />
        <FieldError
          id="project-image-caption-error"
          errors={fieldError("imageCaption")}
        />
      </div>

      {hasCover ? (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            name="imageIsCover"
            className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
          />
          <span>Use as the project cover image</span>
        </label>
      ) : (
        <p className="text-xs text-slate-500">
          This project has no cover yet. The uploaded image will be used as the
          cover image.
        </p>
      )}

      <SubmitButton
        label="Upload and add image"
        pendingLabel="Uploading…"
        size="sm"
      />
    </form>
  );
}

export function ProjectImageAddForm({
  projectId,
  media,
  hasCover,
}: ProjectImageAddFormProps) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    addProjectImageAction,
    { status: "idle" },
  );
  const fieldError = (name: string) => state.fieldErrors?.[name];

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="projectId" value={projectId} />

      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.message}
        </p>
      )}
      {state.status === "success" && state.message && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {state.message}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="mediaAssetId" className={labelClass}>
            Media asset
          </label>
          <select
            id="mediaAssetId"
            name="mediaAssetId"
            required
            defaultValue=""
            className={selectClass}
          >
            <option value="">Choose an image…</option>
            {media.map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.originalFilename}
                {asset.altText ? ` — ${asset.altText}` : ""}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500">
            Upload new files in the <a className="font-medium text-brand" href="/admin/media">Media library</a>.
          </p>
        </div>
        <div>
          <label htmlFor="altText" className={labelClass}>
            Alt text
          </label>
          <input
            id="altText"
            name="altText"
            required
            maxLength={250}
            className={inputClass}
            aria-describedby={fieldError("altText") ? "altText-error" : "altText-hint"}
          />
          <p id="altText-hint" className="mt-1 text-xs text-slate-500">
            Describe what the image shows. Required for accessibility.
          </p>
          <FieldError id="altText-error" errors={fieldError("altText")} />
        </div>
      </div>

      <div>
        <label htmlFor="caption" className={labelClass}>
          Caption <span className="text-slate-400">(optional)</span>
        </label>
        <textarea
          id="caption"
          name="caption"
          maxLength={300}
          className={textareaClass}
        />
      </div>

      {hasCover ? (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            name="isCover"
            className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
          />
          <span>Use as the project cover image</span>
        </label>
      ) : (
        <p className="text-xs text-slate-500">
          This project has no cover yet. The added image will be used as the
          cover image.
        </p>
      )}

      <SubmitButton label="Add image" pendingLabel="Adding image…" size="sm" />
    </form>
  );
}

interface ProjectImageEditFormProps {
  projectId: string;
  image: {
    id: string;
    altText: string;
    caption: string | null;
    isCover: boolean;
  };
}

export function ProjectImageEditForm({
  projectId,
  image,
}: ProjectImageEditFormProps) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    updateProjectImageAction,
    { status: "idle" },
  );
  const fieldError = (name: string) => state.fieldErrors?.[name];

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="imageId" value={image.id} />

      <div>
        <label htmlFor={`alt-${image.id}`} className={labelClass}>
          Alt text
        </label>
        <input
          id={`alt-${image.id}`}
          name="altText"
          required
          maxLength={250}
          defaultValue={image.altText}
          className={inputClass}
        />
        <FieldError id="image-alt-error" errors={fieldError("altText")} />
      </div>

      <div>
        <label htmlFor={`caption-${image.id}`} className={labelClass}>
          Caption
        </label>
        <textarea
          id={`caption-${image.id}`}
          name="caption"
          maxLength={300}
          defaultValue={image.caption ?? ""}
          className={textareaClass}
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          name="isCover"
          defaultChecked={image.isCover}
          className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
        />
        <span>Cover image</span>
      </label>

      {state.status === "error" && state.message && (
        <p role="alert" className="text-xs text-red-700">
          {state.message}
        </p>
      )}
      {state.status === "success" && state.message && (
        <p role="status" className="text-xs text-emerald-700">
          {state.message}
        </p>
      )}

      <SubmitButton label="Save image" pendingLabel="Saving…" size="sm" />
    </form>
  );
}
