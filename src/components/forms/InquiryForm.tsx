"use client";

import React, { useEffect, useId, useRef, useState } from "react";

import { Button, Card } from "@/components/ui";
import { INQUIRY_HONEYPOT_FIELD } from "@/modules/inquiries/domain/spam";

interface InquiryServiceOption {
  id: string;
  title: string;
}

interface InquiryFormProps {
  services: InquiryServiceOption[];
}

interface FormValues {
  name: string;
  email: string;
  company: string;
  serviceId: string;
  subject: string;
  message: string;
  website: string;
}

type SubmissionStatus = "idle" | "submitting" | "success" | "error";

interface ApiErrorDetail {
  field?: string;
  message: string;
}

interface ApiErrorResponse {
  success?: false;
  error?: {
    code?: string;
    message?: string;
    details?: ApiErrorDetail[];
  };
}

const EMPTY_FORM: FormValues = {
  name: "",
  email: "",
  company: "",
  serviceId: "",
  subject: "",
  message: "",
  website: "",
};

const fieldClasses =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition-[border-color] duration-[var(--motion-fast)] ease-[var(--ease-standard)] focus:border-brand focus:ring-2 focus:ring-brand aria-[invalid=true]:border-red-400 aria-[invalid=true]:transition-none";

function isErrorResponse(value: unknown): value is ApiErrorResponse {
  return typeof value === "object" && value !== null;
}

export function InquiryForm({ services }: InquiryFormProps) {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const statusId = useId();
  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === "success") {
      successHeadingRef.current?.focus();
    }
  }, [status]);

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function fieldErrorId(field: keyof FormValues): string | undefined {
    return fieldErrors[field] ? `${statusId}-${field}-error` : undefined;
  }

  function resetForAnotherMessage() {
    setValues(EMPTY_FORM);
    setFieldErrors({});
    setErrorMessage(null);
    setStatus("idle");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setFieldErrors({});
    setErrorMessage(null);

    try {
      const response = await fetch("/api/v1/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (response.ok) {
        setStatus("success");
        return;
      }

      if (isErrorResponse(payload)) {
        const details = payload.error?.details ?? [];
        const nextFieldErrors: Record<string, string> = {};

        for (const detail of details) {
          if (detail.field && detail.field in EMPTY_FORM) {
            nextFieldErrors[detail.field] = detail.message;
          }
        }

        setFieldErrors(nextFieldErrors);
        setErrorMessage(
          payload.error?.message ??
            "We could not submit your inquiry. Please check the form and try again.",
        );
      } else {
        setErrorMessage(
          "We could not submit your inquiry. Please try again shortly.",
        );
      }

      setStatus("error");
    } catch {
      setErrorMessage(
        "A network error prevented submission. Check your connection and try again.",
      );
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <Card className="success-panel-enter p-8">
        <div
          className="py-12 text-center"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <div
            className="success-check-enter mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-600"
            aria-hidden="true"
          >
            ✓
          </div>
          <h2
            ref={successHeadingRef}
            tabIndex={-1}
            className="mb-2 text-2xl font-bold text-slate-900"
          >
            Inquiry Received
          </h2>
          <p className="mx-auto mb-6 max-w-md text-sm text-slate-600">
            Thank you for reaching out. Our engineering team will review your
            message and respond shortly.
          </p>
          <Button variant="outline" onClick={resetForAnotherMessage}>
            Send Another Message
          </Button>
        </div>
      </Card>
    );
  }

  const isSubmitting = status === "submitting";

  return (
    <Card className="p-8">
      <form
        onSubmit={handleSubmit}
        className="space-y-6"
        aria-busy={isSubmitting}
      >
        {status === "error" && errorMessage && (
          <div
            role="alert"
            className="error-banner-enter rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {errorMessage}
          </div>
        )}

        <p id={statusId} className="sr-only" aria-live="polite">
          {isSubmitting ? "Submitting your inquiry." : ""}
        </p>

        {/* Honeypot: hidden from visitors, never focusable. */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor={`${statusId}-${INQUIRY_HONEYPOT_FIELD}`}>
            Website
          </label>
          <input
            id={`${statusId}-${INQUIRY_HONEYPOT_FIELD}`}
            name={INQUIRY_HONEYPOT_FIELD}
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(event) =>
              updateField(INQUIRY_HONEYPOT_FIELD, event.target.value)
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrorId("name")}
              className={fieldClasses}
              placeholder="Jane Doe"
            />
            {fieldErrors.name && (
              <p
                id={`${statusId}-name-error`}
                className="mt-1 text-xs text-red-600"
              >
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              autoComplete="email"
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrorId("email")}
              className={fieldClasses}
              placeholder="jane@company.com"
            />
            {fieldErrors.email && (
              <p
                id={`${statusId}-email-error`}
                className="mt-1 text-xs text-red-600"
              >
                {fieldErrors.email}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="company"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Company Name{" "}
              <span className="font-normal text-slate-600">(Optional)</span>
            </label>
            <input
              type="text"
              id="company"
              name="company"
              maxLength={150}
              autoComplete="organization"
              value={values.company}
              onChange={(event) => updateField("company", event.target.value)}
              aria-invalid={Boolean(fieldErrors.company)}
              aria-describedby={fieldErrorId("company")}
              className={fieldClasses}
              placeholder="Acme Corp"
            />
            {fieldErrors.company && (
              <p
                id={`${statusId}-company-error`}
                className="mt-1 text-xs text-red-600"
              >
                {fieldErrors.company}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="serviceId"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Relevant Service{" "}
              <span className="font-normal text-slate-600">(Optional)</span>
            </label>
            <select
              id="serviceId"
              name="serviceId"
              value={values.serviceId}
              onChange={(event) => updateField("serviceId", event.target.value)}
              aria-invalid={Boolean(fieldErrors.serviceId)}
              aria-describedby={fieldErrorId("serviceId")}
              className={`${fieldClasses} bg-white`}
            >
              <option value="">Select a service...</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.title}
                </option>
              ))}
            </select>
            {fieldErrors.serviceId && (
              <p
                id={`${statusId}-serviceId-error`}
                className="mt-1 text-xs text-red-600"
              >
                {fieldErrors.serviceId}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="subject"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Subject <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="subject"
            name="subject"
            required
            minLength={3}
            maxLength={200}
            value={values.subject}
            onChange={(event) => updateField("subject", event.target.value)}
            aria-invalid={Boolean(fieldErrors.subject)}
            aria-describedby={fieldErrorId("subject")}
            className={fieldClasses}
            placeholder="Web Application Development Inquiry"
          />
          {fieldErrors.subject && (
            <p
              id={`${statusId}-subject-error`}
              className="mt-1 text-xs text-red-600"
            >
              {fieldErrors.subject}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="message"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Message / Scope Details <span className="text-red-500">*</span>
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            required
            minLength={10}
            maxLength={5000}
            value={values.message}
            onChange={(event) => updateField("message", event.target.value)}
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={fieldErrorId("message")}
            className={fieldClasses}
            placeholder="Please describe your requirements, timeline, and goals..."
          />
          {fieldErrors.message && (
            <p
              id={`${statusId}-message-error`}
              className="mt-1 text-xs text-red-600"
            >
              {fieldErrors.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full sm:w-auto"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Submitting..." : "Submit Inquiry"}
        </Button>
      </form>
    </Card>
  );
}
