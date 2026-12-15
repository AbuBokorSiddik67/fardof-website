export const ROLE_NAMES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  EDITOR: "EDITOR",
} as const;

export type RoleName = (typeof ROLE_NAMES)[keyof typeof ROLE_NAMES];

/**
 * Permission keys follow the admin API contract in docs/API_CONTRACT.md.
 * Keys are persisted in the Permission table and checked on the server for
 * every protected read and mutation.
 */
export const PERMISSIONS = {
  SERVICE_READ: "service.read",
  SERVICE_CREATE: "service.create",
  SERVICE_UPDATE: "service.update",
  SERVICE_PUBLISH: "service.publish",
  SERVICE_ARCHIVE: "service.archive",

  PORTFOLIO_READ: "portfolio.read",
  PORTFOLIO_CREATE: "portfolio.create",
  PORTFOLIO_UPDATE: "portfolio.update",
  PORTFOLIO_ARCHIVE: "portfolio.archive",
  PORTFOLIO_PUBLISH: "portfolio.publish",

  PORTFOLIO_CATEGORY_READ: "portfolio.category.read",
  PORTFOLIO_CATEGORY_CREATE: "portfolio.category.create",
  PORTFOLIO_CATEGORY_UPDATE: "portfolio.category.update",

  PORTFOLIO_TECHNOLOGY_READ: "portfolio.technology.read",
  PORTFOLIO_TECHNOLOGY_CREATE: "portfolio.technology.create",
  PORTFOLIO_TECHNOLOGY_UPDATE: "portfolio.technology.update",

  INQUIRY_READ: "inquiry.read",
  INQUIRY_UPDATE: "inquiry.update",

  MEDIA_READ: "media.read",
  MEDIA_UPLOAD: "media.upload",
  MEDIA_DELETE: "media.delete",

  USER_READ: "user.read",
  USER_MANAGE: "user.manage",
  ROLE_READ: "role.read",
  ROLE_MANAGE: "role.manage",
  AUDIT_READ: "audit.read",
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS = Object.values(PERMISSIONS) as PermissionKey[];

export const PERMISSION_DESCRIPTIONS: Record<PermissionKey, string> = {
  "service.read": "View services, including drafts, in the admin CMS.",
  "service.create": "Create services.",
  "service.update": "Edit services.",
  "service.publish": "Publish and unpublish services.",
  "service.archive": "Archive services.",

  "portfolio.read": "View portfolio projects, including drafts, in the admin CMS.",
  "portfolio.create": "Create portfolio projects.",
  "portfolio.update": "Edit portfolio projects.",
  "portfolio.archive": "Archive portfolio projects.",
  "portfolio.publish": "Publish and unpublish portfolio projects.",

  "portfolio.category.read": "View portfolio categories.",
  "portfolio.category.create": "Create portfolio categories.",
  "portfolio.category.update": "Edit portfolio categories.",

  "portfolio.technology.read": "View technology tags.",
  "portfolio.technology.create": "Create technology tags.",
  "portfolio.technology.update": "Edit technology tags.",

  "inquiry.read": "View submitted inquiries.",
  "inquiry.update": "Update inquiry status.",

  "media.read": "View the media library.",
  "media.upload": "Upload media assets.",
  "media.delete": "Delete unreferenced media assets.",

  "user.read": "View admin users.",
  "user.manage": "Create, deactivate, and assign roles to admin users.",
  "role.read": "View roles and permissions.",
  "role.manage": "Manage roles and permissions.",
  "audit.read": "View the audit log.",
};

/**
 * Default permissions seeded for each approved role. Publishing, archiving,
 * and security administration are intentionally separate permissions.
 */
export const DEFAULT_ROLE_PERMISSIONS: Record<
  RoleName,
  readonly PermissionKey[]
> = {
  SUPER_ADMIN: ALL_PERMISSIONS,
  EDITOR: [
    PERMISSIONS.SERVICE_READ,
    PERMISSIONS.SERVICE_CREATE,
    PERMISSIONS.SERVICE_UPDATE,
    PERMISSIONS.PORTFOLIO_READ,
    PERMISSIONS.PORTFOLIO_CREATE,
    PERMISSIONS.PORTFOLIO_UPDATE,
    PERMISSIONS.PORTFOLIO_CATEGORY_READ,
    PERMISSIONS.PORTFOLIO_CATEGORY_CREATE,
    PERMISSIONS.PORTFOLIO_CATEGORY_UPDATE,
    PERMISSIONS.PORTFOLIO_TECHNOLOGY_READ,
    PERMISSIONS.PORTFOLIO_TECHNOLOGY_CREATE,
    PERMISSIONS.PORTFOLIO_TECHNOLOGY_UPDATE,
    PERMISSIONS.INQUIRY_READ,
    PERMISSIONS.INQUIRY_UPDATE,
    PERMISSIONS.MEDIA_READ,
  ],
};
