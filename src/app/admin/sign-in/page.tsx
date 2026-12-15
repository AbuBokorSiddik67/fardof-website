import type { Metadata } from "next";
import Link from "next/link";

import { SignInForm } from "@/components/forms/SignInForm";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: `Admin Sign In | ${SITE_NAME}`,
  description: "Authorized staff sign-in for the company content management system.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminSignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <BrandLogo className="text-slate-900" />
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
            Admin sign in
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Authorized staff only. Public registration is not available.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <SignInForm />
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          <Link href="/" className="font-medium text-brand hover:text-brand-hover">
            Return to the public website
          </Link>
        </p>
      </div>
    </div>
  );
}
