import React from "react";

export const inputClass =
  "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-soft disabled:bg-slate-50";

export const textareaClass = `${inputClass} min-h-28 resize-y`;

export const selectClass = inputClass;

export const labelClass = "mb-1.5 block text-sm font-medium text-slate-800";

export const hintClass = "mt-1 text-xs leading-relaxed text-slate-500";

export const errorClass = "mt-1 text-xs text-red-700";

interface FieldErrorProps {
  id: string;
  errors?: string[];
}

export function FieldError({ id, errors }: FieldErrorProps) {
  if (!errors || errors.length === 0) return null;

  return (
    <p id={id} className={errorClass}>
      {errors.join(" ")}
    </p>
  );
}

interface FormSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function FormSection({
  title,
  description,
  children,
}: FormSectionProps) {
  return (
    <fieldset className="rounded-xl border border-slate-200 bg-white p-6">
      <legend className="px-2 text-base font-bold text-slate-900">
        {title}
      </legend>
      {description && (
        <p className="mb-5 mt-1 text-sm leading-relaxed text-slate-600">
          {description}
        </p>
      )}
      <div className="mt-4 space-y-5">{children}</div>
    </fieldset>
  );
}
