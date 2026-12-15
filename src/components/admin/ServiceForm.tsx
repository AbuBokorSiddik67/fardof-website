"use client";

import { useActionState } from "react";

import {
  createServiceAction,
  updateServiceAction,
} from "@/app/admin/(protected)/services/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import {
  FieldError,
  FormSection,
  inputClass,
  labelClass,
  textareaClass,
} from "@/components/admin/form-controls";
import type { AdminActionState } from "@/modules/shared/application/action-state";

export interface ServiceFormValues {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  icon: string;
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
}

export function ServiceForm({ initial }: { initial: ServiceFormValues }) {
  const isEdit = Boolean(initial.id);
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    isEdit ? updateServiceAction : createServiceAction,
    { status: "idle" },
  );

  const fieldError = (name: string) => state.fieldErrors?.[name];

  return (
    <form action={formAction} className="space-y-6" noValidate>
      {isEdit && <input type="hidden" name="id" value={initial.id} />}

      {state.status === "error" && state.message && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {state.message}
        </div>
      )}
      {state.status === "success" && state.message && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {state.message}
        </div>
      )}

      <FormSection
        title="Service information"
        description="Published services appear on the public services listing and detail page."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="title" className={labelClass}>
              Title
            </label>
            <input
              id="title"
              name="title"
              required
              maxLength={120}
              defaultValue={initial.title}
              className={inputClass}
              aria-invalid={Boolean(fieldError("title"))}
              aria-describedby={fieldError("title") ? "title-error" : undefined}
            />
            <FieldError id="title-error" errors={fieldError("title")} />
          </div>
          <div>
            <label htmlFor="slug" className={labelClass}>
              Slug
            </label>
            <input
              id="slug"
              name="slug"
              required
              maxLength={120}
              defaultValue={initial.slug}
              className={inputClass}
              aria-invalid={Boolean(fieldError("slug"))}
              aria-describedby={fieldError("slug") ? "slug-error" : "slug-hint"}
            />
            <p id="slug-hint" className="mt-1 text-xs text-slate-500">
              Lowercase letters, numbers, and hyphens only.
            </p>
            <FieldError id="slug-error" errors={fieldError("slug")} />
          </div>
        </div>

        <div>
          <label htmlFor="summary" className={labelClass}>
            Short summary
          </label>
          <textarea
            id="summary"
            name="summary"
            required
            maxLength={300}
            defaultValue={initial.summary}
            className={textareaClass}
            aria-invalid={Boolean(fieldError("summary"))}
            aria-describedby={
              fieldError("summary") ? "summary-error" : undefined
            }
          />
          <FieldError id="summary-error" errors={fieldError("summary")} />
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>
            Full description
          </label>
          <textarea
            id="description"
            name="description"
            required
            maxLength={20000}
            defaultValue={initial.description}
            className={`${textareaClass} min-h-56`}
            aria-invalid={Boolean(fieldError("description"))}
            aria-describedby={
              fieldError("description") ? "description-error" : undefined
            }
          />
          <FieldError
            id="description-error"
            errors={fieldError("description")}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="icon" className={labelClass}>
              Icon name <span className="text-slate-400">(optional)</span>
            </label>
            <input
              id="icon"
              name="icon"
              maxLength={80}
              defaultValue={initial.icon}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="sortOrder" className={labelClass}>
              Sort order
            </label>
            <input
              id="sortOrder"
              name="sortOrder"
              type="number"
              min={0}
              max={10000}
              defaultValue={initial.sortOrder}
              className={inputClass}
            />
            <FieldError id="sortOrder-error" errors={fieldError("sortOrder")} />
          </div>
        </div>
      </FormSection>

      <FormSection
        title="SEO"
        description="Optional metadata overrides. Public pages fall back to the service title and summary."
      >
        <div>
          <label htmlFor="seoTitle" className={labelClass}>
            SEO title
          </label>
          <input
            id="seoTitle"
            name="seoTitle"
            maxLength={70}
            defaultValue={initial.seoTitle}
            className={inputClass}
          />
          <FieldError id="seoTitle-error" errors={fieldError("seoTitle")} />
        </div>
        <div>
          <label htmlFor="seoDescription" className={labelClass}>
            SEO description
          </label>
          <textarea
            id="seoDescription"
            name="seoDescription"
            maxLength={160}
            defaultValue={initial.seoDescription}
            className={textareaClass}
          />
          <FieldError
            id="seoDescription-error"
            errors={fieldError("seoDescription")}
          />
        </div>
      </FormSection>

      <div className="flex justify-end gap-3">
        <SubmitButton
          label={isEdit ? "Save service" : "Create draft service"}
          pendingLabel="Saving service…"
        />
      </div>
    </form>
  );
}
