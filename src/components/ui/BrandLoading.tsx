import { BRAND } from "@/lib/brand";

interface BrandLoadingProps {
  label?: string;
  className?: string;
}

/**
 * Branded route-loading state. The visuals are CSS-only and aria-hidden, while
 * the status region announces one stable message to assistive technology.
 * No image request is involved, so the loader paints immediately.
 */
export function BrandLoading({
  label = "Loading…",
  className = "",
}: BrandLoadingProps) {
  const letters = BRAND.name.split("");

  return (
    <div
      role="status"
      aria-live="polite"
      className={`relative flex min-h-[60vh] items-center justify-center overflow-hidden px-6 py-16 ${className}`.trim()}
    >
      <span className="sr-only">
        {BRAND.name} — {label}
      </span>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="brand-loader-glow absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(229,9,38,0.16),transparent_68%)]" />
      </div>

      <div
        aria-hidden="true"
        className="relative flex flex-col items-center text-center"
      >
        <div className="flex items-center">
          <span className="text-3xl font-extrabold uppercase tracking-[0.16em] text-slate-900 sm:text-4xl">
            {letters.map((letter, index) => (
              <span
                key={`${letter}-${index}`}
                className="brand-loader-letter inline-block"
                style={{ animationDelay: `${0.08 + index * 0.055}s` }}
              >
                {letter}
              </span>
            ))}
          </span>
          <span className="brand-loader-dot ml-2 h-2 w-2 rounded-full bg-brand" />
        </div>

        <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500 sm:text-xs">
          {BRAND.tagline}
        </p>

        <span className="mt-8 block h-1 w-40 overflow-hidden rounded-full bg-slate-100">
          <span className="brand-loader-progress block h-full w-1/3 rounded-full bg-brand" />
        </span>
      </div>
    </div>
  );
}
