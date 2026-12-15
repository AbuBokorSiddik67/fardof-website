import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function AdminLoading() {
  return (
    <div>
      <LoadingSpinner size="md" label="Loading admin content…" className="mb-8" />
      <div className="animate-pulse" aria-hidden="true">
        <div className="mb-3 h-4 w-20 rounded bg-slate-200" />
        <div className="mb-8 h-8 w-64 rounded bg-slate-200" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-64 rounded-xl border border-slate-200 bg-white lg:col-span-2" />
          <div className="h-64 rounded-xl border border-slate-200 bg-white" />
        </div>
      </div>
    </div>
  );
}
