"use client";

import { useActionState } from "react";

import {
  createCategoryAction,
  createTechnologyAction,
  updateCategoryAction,
  updateTechnologyAction,
} from "@/app/admin/(protected)/portfolio/taxonomy-actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import {
  FieldError,
  inputClass,
  labelClass,
} from "@/components/admin/form-controls";
import type { AdminActionState } from "@/modules/shared/application/action-state";

export interface CategoryFormValues {
  id?: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
}

function ActionFeedback({ state }: { state: AdminActionState }) {
  if (state.status === "error" && state.message) {
    return (
      <p role="alert" className="text-xs text-red-700">
        {state.message}
      </p>
    );
  }

  if (state.status === "success" && state.message) {
    return (
      <p role="status" className="text-xs text-emerald-700">
        {state.message}
      </p>
    );
  }

  return null;
}

export function CategoryForm({ initial }: { initial: CategoryFormValues }) {
  const isEdit = Boolean(initial.id);
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    isEdit ? updateCategoryAction : createCategoryAction,
    { status: "idle" },
  );
  const fieldError = (name: string) => state.fieldErrors?.[name];

  return (
    <form action={formAction} className="space-y-3" noValidate>
      {isEdit && <input type="hidden" name="id" value={initial.id} />}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className={labelClass} htmlFor={`category-name-${initial.id ?? "new"}`}>
            Name
          </label>
          <input
            id={`category-name-${initial.id ?? "new"}`}
            name="name"
            required
            maxLength={80}
            defaultValue={initial.name}
            className={inputClass}
          />
          <FieldError id="category-name-error" errors={fieldError("name")} />
        </div>
        <div>
          <label className={labelClass} htmlFor={`category-slug-${initial.id ?? "new"}`}>
            Slug
          </label>
          <input
            id={`category-slug-${initial.id ?? "new"}`}
            name="slug"
            required
            maxLength={120}
            defaultValue={initial.slug}
            className={inputClass}
          />
          <FieldError id="category-slug-error" errors={fieldError("slug")} />
        </div>
        <div>
          <label
            className={labelClass}
            htmlFor={`category-description-${initial.id ?? "new"}`}
          >
            Description
          </label>
          <input
            id={`category-description-${initial.id ?? "new"}`}
            name="description"
            maxLength={300}
            defaultValue={initial.description}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor={`category-order-${initial.id ?? "new"}`}>
            Sort order
          </label>
          <input
            id={`category-order-${initial.id ?? "new"}`}
            name="sortOrder"
            type="number"
            min={0}
            max={10000}
            defaultValue={initial.sortOrder}
            className={inputClass}
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <SubmitButton
          label={isEdit ? "Save category" : "Add category"}
          pendingLabel="Saving…"
          size="sm"
        />
        <ActionFeedback state={state} />
      </div>
    </form>
  );
}

export interface TechnologyFormValues {
  id?: string;
  name: string;
  slug: string;
  websiteUrl: string;
  icon: string;
}

export function TechnologyForm({
  initial,
}: {
  initial: TechnologyFormValues;
}) {
  const isEdit = Boolean(initial.id);
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    isEdit ? updateTechnologyAction : createTechnologyAction,
    { status: "idle" },
  );
  const fieldError = (name: string) => state.fieldErrors?.[name];

  return (
    <form action={formAction} className="space-y-3" noValidate>
      {isEdit && <input type="hidden" name="id" value={initial.id} />}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            className={labelClass}
            htmlFor={`technology-name-${initial.id ?? "new"}`}
          >
            Name
          </label>
          <input
            id={`technology-name-${initial.id ?? "new"}`}
            name="name"
            required
            maxLength={80}
            defaultValue={initial.name}
            className={inputClass}
          />
          <FieldError id="technology-name-error" errors={fieldError("name")} />
        </div>
        <div>
          <label
            className={labelClass}
            htmlFor={`technology-slug-${initial.id ?? "new"}`}
          >
            Slug
          </label>
          <input
            id={`technology-slug-${initial.id ?? "new"}`}
            name="slug"
            required
            maxLength={120}
            defaultValue={initial.slug}
            className={inputClass}
          />
          <FieldError id="technology-slug-error" errors={fieldError("slug")} />
        </div>
        <div>
          <label
            className={labelClass}
            htmlFor={`technology-website-${initial.id ?? "new"}`}
          >
            Website URL
          </label>
          <input
            id={`technology-website-${initial.id ?? "new"}`}
            name="websiteUrl"
            type="url"
            maxLength={2048}
            defaultValue={initial.websiteUrl}
            className={inputClass}
          />
          <FieldError
            id="technology-website-error"
            errors={fieldError("websiteUrl")}
          />
        </div>
        <div>
          <label
            className={labelClass}
            htmlFor={`technology-icon-${initial.id ?? "new"}`}
          >
            Icon name
          </label>
          <input
            id={`technology-icon-${initial.id ?? "new"}`}
            name="icon"
            maxLength={80}
            defaultValue={initial.icon}
            className={inputClass}
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <SubmitButton
          label={isEdit ? "Save technology" : "Add technology"}
          pendingLabel="Saving…"
          size="sm"
        />
        <ActionFeedback state={state} />
      </div>
    </form>
  );
}
