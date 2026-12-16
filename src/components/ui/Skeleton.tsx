import React from "react";

interface SkeletonProps {
  className?: string;
}

/**
 * Decorative skeleton block with a gentle opacity pulse. Reduced-motion users
 * see a static placeholder via the targeted rule in globals.css.
 */
export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-pulse ${className}`.trim()}
    />
  );
}

interface LoadingRegionProps {
  /** Stable status message announced once for this loading region. */
  label?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Accessible container for a Suspense loading fallback. The live status message
 * lives outside the decorative aria-hidden skeleton content so assistive
 * technology hears one concise loading state while placeholders remain hidden.
 */
export function LoadingRegion({
  label = "Loading content…",
  className = "",
  children,
}: LoadingRegionProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={className.trim() || undefined}
    >
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}
