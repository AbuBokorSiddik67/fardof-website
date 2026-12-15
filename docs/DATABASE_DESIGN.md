# Database Design — MVP

This is a model specification for implementation. It is not a verified, production-ready Prisma
schema. Validate all relations, adapter requirements, referential actions, indexes, and migrations.

## 1. Identity and access

- `User`: admin identity, email, name, active state, auth-provider relationship,
  and an Argon2id password hash for the credentials sign-in flow. The hash is
  server-only and is never selected for client-facing responses.
- `Role`: e.g. `SUPER_ADMIN`, `EDITOR`.
- `Permission`: granular key such as `portfolio.create`, `portfolio.publish`.
- `UserRole`: many-to-many user-role assignment.
- `RolePermission`: many-to-many role-permission assignment.
- Add the exact models required by the chosen Auth.js adapter/version (for example Account,
  Session, VerificationToken when required).
- The MVP credentials flow uses Auth.js encrypted JWT session cookies, so `Session`
  is retained for future adapter-compatible flows rather than used by credentials sign-in.

## 2. Portfolio entities — core MVP

### Project
Suggested fields:
- `id`, `title`, `slug` (unique)
- `projectType`: CLIENT | INTERNAL | PERSONAL | CONCEPT
- `summary`
- `overview`, `challenge`, `solution`, `features`, `outcome` (choose structured text/JSON carefully)
- `clientName` and optional client logo media relation; only show with permission
- `liveDemoUrl`, `repositoryUrl` (optional)
- `status`: DRAFT | PUBLISHED | ARCHIVED
- `isFeatured`, `publishedAt`, `sortOrder`
- `seoTitle`, `seoDescription`
- `createdAt`, `updatedAt`, optional `archivedAt`

### ProjectCategory
- `id`, `name`, `slug` (unique), description (optional)
- Many-to-many relation to Project through `ProjectCategoryAssignment`.

### Technology
- `id`, `name`, `slug` (unique), optional website/icon metadata
- Many-to-many relation to Project through `ProjectTechnology`.

### ProjectImage
- `id`, `projectId`, `mediaAssetId` or storage key
- `altText`, `caption` (optional), `sortOrder`, `isCover`
- Keep image order persisted. Enforce at most one cover per project in application logic or with a
  database-supported constraint where feasible.

### Optional ProjectRevision
Add only if revision history is required for launch. Otherwise rely on audit events and backups.

## 3. Other content and operations

- `Service`: title/name, unique slug, summary, body, status, sort order, SEO fields.
- `Inquiry`: name, email, optional company/service, subject, message, status, timestamps.
- `MediaAsset`: storage key, original filename, MIME type, byte size, dimensions, alt text,
  uploader, timestamps. Store storage keys, not local filesystem paths.
- `AuditLog`: actor, action, entity type/id, safe metadata, timestamp.

## 4. Relationships

- User <-> Role through UserRole.
- Role <-> Permission through RolePermission.
- Project <-> ProjectCategory through ProjectCategoryAssignment.
- Project <-> Technology through ProjectTechnology.
- Project -> ProjectImage (one-to-many).
- ProjectImage -> MediaAsset (optional/required depending on storage design).
- Inquiry -> Service (optional many-to-one).
- MediaAsset -> User (optional uploader relation).
- AuditLog -> User (optional actor relation; retain audit logs if a user is deactivated).

## 5. Constraints and indexes

- Unique: User.email, Role.name, Permission.key, Service.slug, Project.slug,
  ProjectCategory.slug, Technology.slug.
- Index: Project.status + publishedAt, Project.status + isFeatured + sortOrder,
  ProjectCategoryAssignment.categoryId + projectId, ProjectTechnology.technologyId + projectId,
  ProjectImage.projectId + sortOrder, Inquiry.status + createdAt,
  AuditLog.entityType + entityId + createdAt.
- Index foreign keys and common filter/sort columns.
- Normalize email before saving.
- Use explicit delete behavior; prefer archive over hard delete for published business content.

## 6. Content and URL safety

- Validate project content and URLs with Zod.
- Allow only `https:` (and local development `http:`) for external demo/repository links.
- Do not accept arbitrary iframe/embed HTML.
- If using JSON content blocks, use versioned schemas and allow-listed block types.
- Never publish credentials, private source code, customer data, or confidential implementation details.

## 7. Migration policy

1. Update `schema.prisma`.
2. Generate a descriptive local development migration.
3. Inspect generated SQL.
4. Test from a clean database.
5. Commit schema and migration together.
6. Use deploy migrations in production; never use development migration commands in production.
