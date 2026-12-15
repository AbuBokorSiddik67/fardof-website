import React from "react";
import Link from "next/link";

import { signOutAction } from "@/app/admin/actions";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Badge, Button } from "@/components/ui";
import { formatEnumLabel } from "@/components/admin/display";
import {
  hasPermission,
  type AccessActor,
} from "@/modules/auth/domain/authorization";
import {
  PERMISSIONS,
  ROLE_NAMES,
  type PermissionKey,
} from "@/modules/auth/domain/permissions";

interface AdminShellProps {
  actor: AccessActor;
  children: React.ReactNode;
}

interface NavItem {
  href: string;
  label: string;
  permission?: PermissionKey;
  secondary?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/services", label: "Services", permission: PERMISSIONS.SERVICE_READ },
  {
    href: "/admin/portfolio",
    label: "Portfolio",
    permission: PERMISSIONS.PORTFOLIO_READ,
  },
  {
    href: "/admin/portfolio/new",
    label: "Add project",
    permission: PERMISSIONS.PORTFOLIO_CREATE,
    secondary: true,
  },
  {
    href: "/admin/portfolio/categories",
    label: "Categories",
    permission: PERMISSIONS.PORTFOLIO_CATEGORY_READ,
    secondary: true,
  },
  {
    href: "/admin/portfolio/technologies",
    label: "Technologies",
    permission: PERMISSIONS.PORTFOLIO_TECHNOLOGY_READ,
    secondary: true,
  },
  { href: "/admin/inquiries", label: "Inquiries", permission: PERMISSIONS.INQUIRY_READ },
  { href: "/admin/media", label: "Media", permission: PERMISSIONS.MEDIA_READ },
  { href: "/admin/users", label: "Users", permission: PERMISSIONS.USER_READ },
  { href: "/admin/roles", label: "Roles", permission: PERMISSIONS.ROLE_READ },
  { href: "/admin/audit", label: "Audit log", permission: PERMISSIONS.AUDIT_READ },
];

function canSee(actor: AccessActor, item: NavItem): boolean {
  return !item.permission || hasPermission(actor, item.permission);
}

export function AdminShell({ actor, children }: AdminShellProps) {
  const visibleItems = NAV_ITEMS.filter((item) => canSee(actor, item));

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to admin content
      </a>

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo href="/admin" size="sm" className="text-slate-900" />
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-500">
              Admin CMS
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-0 text-right">
              <p className="truncate text-sm font-semibold text-slate-900">
                {actor.name ?? actor.email ?? "Admin"}
              </p>
              <p className="truncate text-xs text-slate-500">{actor.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {actor.roles.map((role) => (
                <Badge
                  key={role}
                  variant={role === ROLE_NAMES.SUPER_ADMIN ? "brand" : "slate"}
                >
                  {formatEnumLabel(role)}
                </Badge>
              ))}
            </div>
            <Link
              href="/"
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              View site
            </Link>
            <form action={signOutAction}>
              <Button type="submit" variant="outline" size="sm">
                Sign out
              </Button>
            </form>
          </div>
        </div>

        <nav
          aria-label="Admin navigation"
          className="mx-auto w-full max-w-7xl overflow-x-auto px-4 pb-3 sm:px-6 lg:px-8"
        >
          <ul className="flex min-w-max flex-wrap items-center gap-1">
            {visibleItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={
                    item.secondary
                      ? "block rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      : "block rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  }
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main
        id="admin-main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 outline-none sm:px-6 lg:px-8"
      >
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4">
        <div className="mx-auto w-full max-w-7xl px-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          FARDOF content management. Protected admin area. All mutations
          are authorized and audited on the server.
        </div>
      </footer>
    </div>
  );
}
