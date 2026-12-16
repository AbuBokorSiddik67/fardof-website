import Link from "next/link";

import { ButtonLink } from "@/components/ui";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-6 py-16 text-center">
      <h3 className="mb-2 text-lg font-bold text-slate-900">{title}</h3>
      <p className="mx-auto max-w-md text-sm text-slate-600">{description}</p>
      {actionLabel && actionHref && (
        <div className="mt-6">
          <ButtonLink href={actionHref} variant="outline" size="sm">
            {actionLabel}
          </ButtonLink>
        </div>
      )}
      {!actionLabel && !actionHref && (
        <p className="mt-4 text-xs text-slate-500">
          <Link
            href="/contact"
            className="font-semibold text-brand transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] hover:text-brand-hover focus-visible:text-brand-hover active:text-brand-dark"
          >
            Contact us
          </Link>{" "}
          if you would like to discuss upcoming work.
        </p>
      )}
    </div>
  );
}
