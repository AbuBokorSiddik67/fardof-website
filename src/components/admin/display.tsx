import React from "react";
import Link from "next/link";

import { Badge } from "@/components/ui";

const CONTENT_STATUS_VARIANTS = {
  DRAFT: "amber",
  PUBLISHED: "green",
  ARCHIVED: "slate",
} as const;

const INQUIRY_STATUS_VARIANTS = {
  NEW: "brand",
  IN_PROGRESS: "amber",
  RESPONDED: "green",
  CLOSED: "slate",
  SPAM: "slate",
} as const;

export function ContentStatusBadge({ status }: { status: string }) {
  const variant =
    CONTENT_STATUS_VARIANTS[status as keyof typeof CONTENT_STATUS_VARIANTS] ??
    "slate";

  return <Badge variant={variant}>{formatEnumLabel(status)}</Badge>;
}

export function InquiryStatusBadge({ status }: { status: string }) {
  const variant =
    INQUIRY_STATUS_VARIANTS[status as keyof typeof INQUIRY_STATUS_VARIANTS] ??
    "slate";

  return <Badge variant={variant}>{formatEnumLabel(status)}</Badge>;
}

export function formatEnumLabel(value: string): string {
  return value
    .split("_")
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(" ");
}

export function formatDate(value: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(value);
}

export function formatDateTime(value: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(value);
}

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
  children?: React.ReactNode;
}

export function PageHeader({
  eyebrow = "Admin",
  title,
  description,
  action,
  children,
}: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand">
          {eyebrow}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            {description}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {action && (
          <Link
            href={action.href}
            className="inline-flex items-center justify-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
          >
            {action.label}
          </Link>
        )}
        {children}
      </div>
    </div>
  );
}
