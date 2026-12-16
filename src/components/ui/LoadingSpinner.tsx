type SpinnerSize = "sm" | "md" | "lg";

const spinnerSizeClasses: Record<SpinnerSize, string> = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-10 w-10 border-[3px]",
};

interface LoadingSpinnerProps {
  label?: string;
  size?: SpinnerSize;
  className?: string;
}

/**
 * Accessible loading indicator for route-level and inline loading states.
 * The visible label is announced through a polite status region; the spinning
 * ring itself is decorative.
 */
export function LoadingSpinner({
  label = "Loading…",
  size = "md",
  className = "",
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`flex items-center justify-center gap-3 ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className={`animate-spin motion-reduce:animate-none rounded-full border-slate-200 border-t-brand ${spinnerSizeClasses[size]}`}
      />
      <span className="text-sm font-medium text-slate-600">{label}</span>
    </div>
  );
}
