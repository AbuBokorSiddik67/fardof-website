"use client";

import { useActionState } from "react";

import {
  createProjectAction,
  updateProjectAction,
} from "@/app/admin/(protected)/portfolio/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import {
  FieldError,
  FormSection,
  inputClass,
  labelClass,
  selectClass,
  textareaClass,
} from "@/components/admin/form-controls";
import type { AdminActionState } from "@/modules/shared/application/action-state";

export interface ProjectFormOption {
  id: string;
  name: string;
}

export interface ProjectFormValues {
  id?: string;
  title: string;
  slug: string;
  projectType: string;
  summary: string;
  overview: string;
  challenge: string;
  solution: string;
  features: string[];
  outcome: string;
  clientName: string;
  clientDisclosureApproved: boolean;
  liveDemoUrl: string;
  repositoryUrl: string;
  categoryIds: string[];
  technologyIds: string[];
  seoTitle: string;
  seoDescription: string;
}

interface ProjectFormProps {
  initial: ProjectFormValues;
  categories: ProjectFormOption[];
  technologies: ProjectFormOption[];
  canUploadMedia?: boolean;
  hasCoverImage?: boolean;
}

const PROJECT_TYPE_OPTIONS = [
  { value: "CLIENT", label: "Client project" },
  { value: "INTERNAL", label: "Internal project" },
  { value: "PERSONAL", label: "Personal project" },
  { value: "CONCEPT", label: "Concept project" },
] as const;

export function ProjectForm({
  initial,
  categories,
  technologies,
  canUploadMedia = false,
  hasCoverImage = false,
}: ProjectFormProps) {
  const isEdit = Boolean(initial.id);
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    isEdit ? updateProjectAction : createProjectAction,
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
        title="Basic information"
        description="Project type labels are shown publicly and must accurately describe the work."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="title" className={labelClass}>
              Project title
            </label>
            <input
              id="title"
              name="title"
              required
              maxLength={160}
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

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="projectType" className={labelClass}>
              Project type
            </label>
            <select
              id="projectType"
              name="projectType"
              required
              defaultValue={initial.projectType || "PERSONAL"}
              className={selectClass}
            >
              {PROJECT_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError
              id="projectType-error"
              errors={fieldError("projectType")}
            />
          </div>
          <div>
            <label htmlFor="summary" className={labelClass}>
              Short summary
            </label>
            <input
              id="summary"
              name="summary"
              required
              maxLength={500}
              defaultValue={initial.summary}
              className={inputClass}
              aria-invalid={Boolean(fieldError("summary"))}
              aria-describedby={
                fieldError("summary") ? "summary-error" : undefined
              }
            />
            <FieldError id="summary-error" errors={fieldError("summary")} />
          </div>
        </div>

        <div>
          <span className={labelClass}>Categories</span>
          <div className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-2">
            {categories.map((category) => (
              <label key={category.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="categoryIds"
                  value={category.id}
                  defaultChecked={initial.categoryIds.includes(category.id)}
                  className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                />
                <span>{category.name}</span>
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            At least one category is required.
          </p>
          <FieldError id="categoryIds-error" errors={fieldError("categoryIds")} />
        </div>
      </FormSection>

      <FormSection
        title={isEdit ? "Add project image" : "Cover image"}
        description={
          isEdit
            ? "Upload a new image for this project. The first image automatically becomes the cover; otherwise choose whether to replace the current cover."
            : "Upload the cover image shown on the portfolio listing and case study page. You can add more gallery images after creating the project."
        }
      >
        {canUploadMedia ? (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="imageFile" className={labelClass}>
                  {isEdit ? "Image file" : "Cover image file"}{" "}
                  <span className="text-slate-400">(optional)</span>
                </label>
                <input
                  id="imageFile"
                  name="imageFile"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                  aria-describedby="imageFile-hint"
                />
                <p id="imageFile-hint" className="mt-1 text-xs text-slate-500">
                  JPEG, PNG, WebP, AVIF, or GIF. Maximum 5 MB. SVG is not
                  accepted.
                </p>
                <FieldError id="imageFile-error" errors={fieldError("imageFile")} />
              </div>
              <div>
                <label htmlFor="imageAltText" className={labelClass}>
                  Image alt text
                </label>
                <input
                  id="imageAltText"
                  name="imageAltText"
                  maxLength={250}
                  className={inputClass}
                  aria-invalid={Boolean(fieldError("imageAltText"))}
                  aria-describedby="imageAltText-hint"
                />
                <p id="imageAltText-hint" className="mt-1 text-xs text-slate-500">
                  Required when an image file is selected. Describe what the
                  image shows for accessibility.
                </p>
                <FieldError
                  id="imageAltText-error"
                  errors={fieldError("imageAltText")}
                />
              </div>
            </div>

            <div>
              <label htmlFor="imageCaption" className={labelClass}>
                Image caption <span className="text-slate-400">(optional)</span>
              </label>
              <textarea
                id="imageCaption"
                name="imageCaption"
                maxLength={300}
                className={textareaClass}
              />
              <FieldError
                id="imageCaption-error"
                errors={fieldError("imageCaption")}
              />
            </div>

            {isEdit && hasCoverImage && (
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  name="imageIsCover"
                  className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                />
                <span>Use this image as the new cover image</span>
              </label>
            )}
            {isEdit && !hasCoverImage && (
              <p className="text-xs text-slate-500">
                This project has no cover yet. The uploaded image will be used
                as the cover image.
              </p>
            )}
          </>
        ) : (
          <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Your account does not have permission to upload media. Ask a Super
            Admin to grant the media.upload permission, or select an existing
            media asset on the project Images page.
          </p>
        )}
      </FormSection>

      <FormSection
        title="Case study"
        description="Describe the problem, your engineering approach, and only outcomes that can be demonstrated."
      >
        <div>
          <label htmlFor="overview" className={labelClass}>
            Project overview
          </label>
          <textarea
            id="overview"
            name="overview"
            required
            maxLength={20000}
            defaultValue={initial.overview}
            className={`${textareaClass} min-h-40`}
            aria-invalid={Boolean(fieldError("overview"))}
            aria-describedby={
              fieldError("overview") ? "overview-error" : undefined
            }
          />
          <FieldError id="overview-error" errors={fieldError("overview")} />
        </div>
        <div>
          <label htmlFor="challenge" className={labelClass}>
            Challenge
          </label>
          <textarea
            id="challenge"
            name="challenge"
            maxLength={20000}
            defaultValue={initial.challenge}
            className={textareaClass}
          />
        </div>
        <div>
          <label htmlFor="solution" className={labelClass}>
            Solution and engineering approach
          </label>
          <textarea
            id="solution"
            name="solution"
            maxLength={20000}
            defaultValue={initial.solution}
            className={textareaClass}
          />
        </div>
        <div>
          <label htmlFor="features" className={labelClass}>
            Key features and responsibilities
          </label>
          <textarea
            id="features"
            name="features"
            maxLength={8000}
            defaultValue={initial.features.join("\n")}
            className={textareaClass}
            aria-describedby="features-hint"
          />
          <p id="features-hint" className="mt-1 text-xs text-slate-500">
            One feature per line.
          </p>
        </div>
        <div>
          <label htmlFor="outcome" className={labelClass}>
            Outcome
          </label>
          <textarea
            id="outcome"
            name="outcome"
            maxLength={20000}
            defaultValue={initial.outcome}
            className={textareaClass}
            aria-describedby="outcome-hint"
          />
          <p id="outcome-hint" className="mt-1 text-xs text-slate-500">
            Only include measurable results supported by evidence. Never invent
            client outcomes.
          </p>
        </div>
      </FormSection>

      <FormSection
        title="Client information"
        description="Client names may only be published with explicit permission. Leave the name empty or keep disclosure unchecked to anonymize it."
      >
        <div>
          <label htmlFor="clientName" className={labelClass}>
            Client name <span className="text-slate-400">(optional)</span>
          </label>
          <input
            id="clientName"
            name="clientName"
            maxLength={160}
            defaultValue={initial.clientName}
            className={inputClass}
          />
        </div>
        <label className="flex items-start gap-3 text-sm text-slate-700">
          <input
            type="checkbox"
            name="clientDisclosureApproved"
            defaultChecked={initial.clientDisclosureApproved}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
          />
          <span>
            Written permission has been obtained to publish this client name.
          </span>
        </label>
      </FormSection>

      <FormSection
        title="Technology"
        description="Select the technologies that should appear in the public technology stack."
      >
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-3 lg:grid-cols-4">
          {technologies.map((technology) => (
            <label key={technology.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="technologyIds"
                value={technology.id}
                defaultChecked={initial.technologyIds.includes(technology.id)}
                className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
              />
              <span>{technology.name}</span>
            </label>
          ))}
        </div>
      </FormSection>

      <FormSection
        title="Links"
        description="Only safe HTTPS links are accepted. Leave a field empty if there is no public demo or repository."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="liveDemoUrl" className={labelClass}>
              Live demo URL
            </label>
            <input
              id="liveDemoUrl"
              name="liveDemoUrl"
              type="url"
              maxLength={2048}
              defaultValue={initial.liveDemoUrl}
              className={inputClass}
              placeholder="https://example.com"
            />
            <FieldError
              id="liveDemoUrl-error"
              errors={fieldError("liveDemoUrl")}
            />
          </div>
          <div>
            <label htmlFor="repositoryUrl" className={labelClass}>
              Public repository URL
            </label>
            <input
              id="repositoryUrl"
              name="repositoryUrl"
              type="url"
              maxLength={2048}
              defaultValue={initial.repositoryUrl}
              className={inputClass}
              placeholder="https://github.com/example/repository"
            />
            <FieldError
              id="repositoryUrl-error"
              errors={fieldError("repositoryUrl")}
            />
          </div>
        </div>
      </FormSection>

      <FormSection
        title="SEO"
        description="Optional metadata overrides for the public project page."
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
          label={isEdit ? "Save project" : "Create draft project"}
          pendingLabel="Saving project…"
        />
      </div>
    </form>
  );
}
