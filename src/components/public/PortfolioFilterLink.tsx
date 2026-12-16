"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useLinkStatus } from "next/link";

function FilterLinkContent({ children }: { children: ReactNode }) {
  const { pending } = useLinkStatus();

  return (
    <span
      className={`inline-flex items-center gap-2 duration-[var(--motion-fast)] ease-[var(--ease-standard)] motion-safe:transition-opacity ${
        pending ? "motion-safe:opacity-60" : "opacity-100"
      }`}
    >
      {children}
    </span>
  );
}

interface PortfolioFilterLinkProps {
  href: string;
  active: boolean;
  children: ReactNode;
}

/**
 * Category filter link with subtle pending feedback while the server-rendered
 * portfolio results navigation is in flight.
 */
export function PortfolioFilterLink({
  href,
  active,
  children,
}: PortfolioFilterLinkProps) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] ${
        active
          ? "bg-brand text-white active:bg-brand-dark"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200 active:bg-slate-200"
      }`}
    >
      <FilterLinkContent>{children}</FilterLinkContent>
    </Link>
  );
}
