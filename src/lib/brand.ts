/**
 * Central brand identity for FARDOF.
 *
 * Keep visual identity in one place so headers, footers, metadata, admin
 * chrome, and generated social images cannot drift apart over time.
 */
export const BRAND = {
  name: "FARDOF",
  tagline: "Software, AI & Cloud Engineering",
  logoPath: "/fardof-logo.png",
  /** Primary brand colour. All other brand colours derive from this value. */
  primaryColor: "#E50926",
} as const;

export const BRAND_NAME = BRAND.name;
export const BRAND_LOGO_PATH = BRAND.logoPath;
