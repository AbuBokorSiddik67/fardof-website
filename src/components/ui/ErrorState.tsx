"use client";

import { Button, ButtonLink } from "@/components/ui";

interface ErrorStateProps {
  error?: unknown;
  retry: () => void;
  title?: string;
  description?: string;
  className?: string;
}

function readDigest(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("digest" in error)) {
    return undefined;
  }

  const digest = (error as { digest?: unknown }).digest;
  return typeof digest === "string" && digest.length > 0 ? digest : undefined;
}

/**
 * Shared, client-safe error fallback used by route error boundaries and the
 * root global error document. It never renders the raw error message, which
 * could contain internal details in development or client-thrown errors.
 */
export function ErrorState({
  error,
  retry,
  title = "We could not load this page",
  description = "Please try again. If the problem continues, contact us and we will help.",
  className = "",
}: ErrorStateProps) {
  const digest = readDigest(error);

  return (
    <div
      role="alert"
      className={`mx-auto w-full max-w-xl rounded-xl border border-slate-200 bg-slate-50 p-8 text-center sm:p-10 ${className}`.trim()}
    >
      <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand-hover">
        Something went wrong
      </p>
      <h1 className="mb-3 text-2xl font-bold text-slate-900 sm:text-3xl">
        {title}
      </h1>
      <p className="mb-8 text-sm leading-relaxed text-slate-700">
        {description}
      </p>
      {digest && (
        <p className="mb-6 break-all text-xs text-slate-600">
          Reference: <span className="font-mono">{digest}</span>
        </p>
      )}
      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <Button onClick={retry} variant="primary">
          Try again
        </Button>
        <ButtonLink href="/" variant="outline">
          Return home
        </ButtonLink>
      </div>
    </div>
  );
}
