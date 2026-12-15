import Link from "next/link";
export default function AdminForbidden() {
  return (
    <div className="mx-auto max-w-xl rounded-xl border border-amber-200 bg-amber-50 p-8 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-amber-700">
        403 — Forbidden
      </p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">
        You do not have access to this section
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-700">
        Your account is signed in, but your role does not include the permission
        required for this page. If you believe this is a mistake, contact a Super
        Admin to review your access.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/admin"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
        >
          Back to dashboard
        </Link>
        <Link
          href="/"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          View public site
        </Link>
      </div>
    </div>
  );
}
