"use client";

import { useActionState } from "react";

import {
  updateMediaAltTextAction,
  uploadMediaAction,
} from "@/app/admin/(protected)/media/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import {
  FieldError,
  inputClass,
  labelClass,
} from "@/components/admin/form-controls";
import type { AdminActionState } from "@/modules/shared/application/action-state";

export function MediaUploadForm() {
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    uploadMediaAction,
    { status: "idle" },
  );
  const fieldError = (name: string) => state.fieldErrors?.[name];

  return (
    <form action={formAction} className="space-y-4" noValidate>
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

      <div>
        <label htmlFor="file" className={labelClass}>
          Image file
        </label>
        <input
          id="file"
          name="file"
          type="file"
          required
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
        />
        <p className="mt-1 text-xs text-slate-500">
          JPEG, PNG, WebP, AVIF, or GIF. Maximum 5 MB. SVG is not accepted.
        </p>
      </div>

      <div>
        <label htmlFor="altText" className={labelClass}>
          Default alt text <span className="text-slate-400">(optional)</span>
        </label>
        <input
          id="altText"
          name="altText"
          maxLength={250}
          className={inputClass}
        />
        <FieldError id="media-alt-error" errors={fieldError("altText")} />
      </div>

      <SubmitButton label="Upload image" pendingLabel="Uploading…" size="sm" />
    </form>
  );
}

export function MediaAltTextForm({
  id,
  altText,
}: {
  id: string;
  altText: string | null;
}) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    updateMediaAltTextAction,
    { status: "idle" },
  );

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`media-alt-${id}`} className="block text-xs font-medium text-slate-700">
        Alt text
      </label>
      <input
        id={`media-alt-${id}`}
        name="altText"
        maxLength={250}
        defaultValue={altText ?? ""}
        className={inputClass}
      />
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
      <SubmitButton label="Save alt text" pendingLabel="Saving…" size="sm" variant="outline" />
    </form>
  );
}
