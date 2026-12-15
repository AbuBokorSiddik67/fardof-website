export const CONTENT_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export function isPublishedStatus(status: string): status is "PUBLISHED" {
  return status === "PUBLISHED";
}
