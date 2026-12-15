/**
 * Invisible honeypot field included in the public inquiry form. A real
 * visitor never fills it, so any non-empty value is treated as automated
 * submission. The route responds with an ordinary success so bots receive no
 * signal about the control.
 */
export const INQUIRY_HONEYPOT_FIELD = "website";

export function isHoneypotTriggered(payload: unknown): boolean {
  if (
    payload === null ||
    typeof payload !== "object" ||
    Array.isArray(payload)
  ) {
    return false;
  }

  const value = (payload as Record<string, unknown>)[INQUIRY_HONEYPOT_FIELD];

  if (value === undefined || value === null) {
    return false;
  }

  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  // Any unexpected non-string value in a hidden field is suspicious.
  return true;
}
