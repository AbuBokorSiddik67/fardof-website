/**
 * Small helpers for reading untrusted `FormData` values in Server Actions.
 * They never trust the submitted value type; everything is narrowed to a
 * string before Zod validation runs.
 */

export function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function formOptionalString(
  formData: FormData,
  key: string,
): string | undefined {
  const value = formData.get(key);
  return typeof value === "string" && value.trim() !== "" ? value : undefined;
}

export function formBoolean(formData: FormData, key: string): boolean {
  const value = formData.get(key);

  return (
    typeof value === "string" &&
    (value === "on" || value === "true" || value === "1")
  );
}

export function formStringArray(formData: FormData, key: string): string[] {
  return formData
    .getAll(key)
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
}

export function formNumber(
  formData: FormData,
  key: string,
): number | undefined {
  const value = formData.get(key);

  if (typeof value !== "string" || value.trim() === "") {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** Splits a textarea into one trimmed entry per non-empty line. */
export function formLines(formData: FormData, key: string): string[] {
  return formString(formData, key)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}
