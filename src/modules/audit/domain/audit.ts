export const AUDIT_ACTIONS = [
  "PROJECT_CREATED",
  "PROJECT_UPDATED",
  "PROJECT_PUBLISHED",
  "PROJECT_UNPUBLISHED",
  "PROJECT_ARCHIVED",
  "PROJECT_FEATURED",
  "PROJECT_UNFEATURED",
  "CATEGORY_CREATED",
  "CATEGORY_UPDATED",
  "TECHNOLOGY_CREATED",
  "TECHNOLOGY_UPDATED",
  "SERVICE_CREATED",
  "SERVICE_UPDATED",
  "SERVICE_PUBLISHED",
  "SERVICE_UNPUBLISHED",
  "SERVICE_ARCHIVED",
  "INQUIRY_STATUS_CHANGED",
  "USER_CREATED",
  "USER_UPDATED",
  "USER_DEACTIVATED",
  "USER_ROLE_ASSIGNED",
  "USER_ROLE_REMOVED",
  "ROLE_CREATED",
  "ROLE_UPDATED",
  "MEDIA_UPLOADED",
  "MEDIA_UPDATED",
  "MEDIA_DELETED",
] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export const AUDIT_ENTITY_TYPES = [
  "Project",
  "ProjectCategory",
  "Technology",
  "Service",
  "Inquiry",
  "User",
  "Role",
  "MediaAsset",
] as const;

export type AuditEntityType = (typeof AUDIT_ENTITY_TYPES)[number];

export type AuditMetadataValue = string | number | boolean | null;

export type AuditMetadata = Record<string, AuditMetadataValue>;
