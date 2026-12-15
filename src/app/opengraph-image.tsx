import { ImageResponse } from "next/og";

import { BRAND } from "@/lib/brand";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/seo";

export const alt = `${SITE_NAME} — ${BRAND.tagline}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

/**
 * Default social preview image, generated at build time. Project pages with a
 * cover image override this through their generateMetadata output.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0f172a 0%, #7f1015 100%)",
          color: "white",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "72px",
              height: "72px",
              borderRadius: "18px",
              background: BRAND.primaryColor,
              fontSize: "34px",
              fontWeight: 900,
            }}
          >
            F
          </div>
          <div style={{ fontSize: "36px", fontWeight: 700, letterSpacing: "1px" }}>
            {SITE_NAME}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
          <div
            style={{
              fontSize: "64px",
              lineHeight: 1.1,
              fontWeight: 800,
              letterSpacing: "-2px",
              maxWidth: "960px",
            }}
          >
            Engineering modern software, AI automation, and secure cloud
            platforms.
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#e2e8f0",
              maxWidth: "900px",
            }}
          >
            {DEFAULT_DESCRIPTION}
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px", fontSize: "22px" }}>
          <span style={{ color: "#fecaca" }}>Software Engineering</span>
          <span style={{ color: "#b91c1c" }}>•</span>
          <span style={{ color: "#fecaca" }}>AI & Automation</span>
          <span style={{ color: "#b91c1c" }}>•</span>
          <span style={{ color: "#fecaca" }}>Cloud & AppSec</span>
        </div>
      </div>
    ),
    size,
  );
}
