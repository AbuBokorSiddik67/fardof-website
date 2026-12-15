import Image from "next/image";
import Link from "next/link";

import { BRAND_LOGO_PATH, BRAND_NAME } from "@/lib/brand";

type BrandLogoSize = "sm" | "md";

interface BrandLogoProps {
  /** Destination for the logo link. Defaults to the public home page. */
  href?: string;
  /** Render the supplied logo on a white tile (for dark surfaces). */
  inverse?: boolean;
  /** Show the FARDOF wordmark next to the mark. */
  showName?: boolean;
  size?: BrandLogoSize;
  priority?: boolean;
  className?: string;
}

const markSizeClasses: Record<BrandLogoSize, string> = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
};

/**
 * Shared FARDOF lockup. Uses the logo supplied in `public/` and keeps the
 * accessible name derived from the visible wordmark.
 */
export function BrandLogo({
  href = "/",
  inverse = false,
  showName = true,
  size = "md",
  priority = false,
  className = "",
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 font-bold tracking-tight ${className}`.trim()}
    >
      <span
        className={
          inverse
            ? "inline-flex items-center justify-center rounded-lg bg-white p-1"
            : "inline-flex items-center justify-center"
        }
      >
        <Image
          src={BRAND_LOGO_PATH}
          alt=""
          width={480}
          height={480}
          priority={priority}
          className={`${markSizeClasses[size]} object-contain`}
        />
      </span>
      {showName && <span className="text-xl font-extrabold uppercase tracking-tight">{BRAND_NAME}</span>}
    </Link>
  );
}
