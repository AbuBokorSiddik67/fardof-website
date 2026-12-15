# Final Project Report

Date: 2026-12-15

## 1. Summary

The MVP is implemented and ready to be deployed from GitHub to Vercel. The
repository now contains:

- A working public website, portfolio/case-study module, services, inquiry
  management, and custom admin CMS.
- Server-side authentication, authorization, validation, rate limiting, audit
  logging, security headers, SEO endpoints, and error monitoring hooks.
- Automated unit, integration, and Playwright end-to-end tests.
- A GitHub Actions CI workflow.
- A Vercel build that applies reviewed database migrations automatically.
- A production-safe media storage adapter using a private Vercel Blob store,
  with a local filesystem fallback for development.
- Deployment runbooks and deployment-safety guards.

No hosting account, PostgreSQL instance, Blob store, or monitoring provider is
provisioned by this repository. Those account-level steps are listed in
`docs/VERCEL_DEPLOYMENT.md`.

## 2. What was added or changed in this task

### Vercel deployment

- Added `vercel.json` with:
  - Next.js framework preset
  - `pnpm install --frozen-lockfile`
  - `pnpm vercel-build` build command
- Added `vercel-build` to `package.json`:
  - `prisma generate`
  - migration safety check
  - production migration deploy
  - `next build`
- Pinned Node.js `24.x` through `engines.node`.
- Added `DIRECT_DATABASE_URL` support for migrations while the runtime keeps
  using the pooled `DATABASE_URL`.
- Added `docs/VERCEL_DEPLOYMENT.md` with the full GitHub → Vercel runbook.

### Database safety and automatic migrations

- Production deploys run `prisma migrate deploy`, never `prisma migrate dev`,
  `prisma db push`, or `prisma migrate reset`.
- Production deploys never run the seed. `vercel-build` has no seed step.
- `prisma/seed.ts` refuses to run when `NODE_ENV=production` or
  `VERCEL_ENV=production`, unless `ALLOW_PRODUCTION_SEED=true` is set
  explicitly.
- Added `prisma/seed-identity.ts` and `scripts/seed-identity.ts`
  (`pnpm db:seed:identity`) to seed only roles and permissions. This is
  idempotent and safe for a new production database; it never touches content,
  users, inquiries, media, or audit rows.
- Refactored the development seed to reuse the same identity seed function.
- Added `scripts/check-migrations.mjs` and `pnpm db:check`, which block
  `DROP TABLE`, `DROP COLUMN`, `DROP SCHEMA`, `TRUNCATE`, and `DELETE FROM` in
  migration SQL unless `ALLOW_DESTRUCTIVE_MIGRATION=true` is set deliberately.
- Added the migration check to CI and the Vercel production build.
- Added a new-field workflow: change the Prisma schema, create and review a
  migration locally, commit both, push, and the production build applies the
  pending migration. Existing rows are preserved.

### Production media storage

- Added `@vercel/blob` (2.9.0). This is the one new runtime dependency in this
  task; it is the Vercel-native private object store and avoids storing uploads
  on the ephemeral serverless filesystem.
- Updated `src/lib/media/storage.ts` to use private Blob storage when
  `BLOB_STORE_ID` or `BLOB_READ_WRITE_TOKEN` is configured, and the local
  `MEDIA_STORAGE_DIR` fallback otherwise.
- Production uploads on Vercel fail with a clear message when no Blob store is
  connected, instead of silently writing to an ephemeral filesystem.
- Media is still served only through `/media/[...key]`, which validates the
  storage key and checks the persisted media record.
- Added `src/lib/media/storage.test.ts` covering storage selection, local
  round-trip, and unsupported file rejection.

### Cleanup

- Removed the unused `src/modules/media/application/media-queries.ts`.
- Removed unused application helpers:
  - `getAdminMedia`
  - `getAdminRole`
  - `withPermission`
  - `listPublicProjectSlugs` / `listPublicServiceSlugs` and their repository
    queries
- Removed 52 unused `React` imports that were left over from the automatic JSX
  runtime migration.
- Removed generated local artifacts: `storage/e2e-media`,
  `playwright-report/`, `test-results/`, and the empty legacy `app/` directory.
- Kept the Fardof brand mark as `src/app/favicon.ico`, converted it to a valid
  multi-size ICO (16–256 px), and removed the duplicate `src/app/icon.png` so
  `/favicon.ico` is the single favicon.
- Kept the local `backups/` database dump (gitignored) and the generated Prisma
  client output, which is required for build and runtime.

### Documentation

- Updated `docs/ENVIRONMENT.md` for `DIRECT_DATABASE_URL`, Vercel Blob, the
  identity-only seed, and production seed restrictions.
- Updated `docs/PRODUCTION_READINESS.md` for automatic Vercel migrations, the
  no-seed deploy rule, the destructive-migration guard, and Blob storage.
- Updated `docs/DEVELOPMENT_PLAN.md` to reflect the new deployment automation.
- Updated `README.md` with new commands and deployment documentation links.
- Added `docs/VERCEL_DEPLOYMENT.md`.
- Added this final report: `docs/FINAL_REPORT.md`.

## 3. Deployment model

Vercel runs this sequence for a production deployment:

```text
pnpm install --frozen-lockfile
pnpm vercel-build
  prisma generate
  node scripts/check-migrations.mjs
  node scripts/deploy-migrations.mjs
  next build
```

`scripts/deploy-migrations.mjs` runs `prisma migrate deploy` only when
`VERCEL_ENV=production`. Preview deployments skip migrations so a preview does
not modify the production schema.

Required production variables:

| Variable | Purpose |
| --- | --- |
| `APP_URL` | Public HTTPS origin; must be set before the first build |
| `DATABASE_URL` | Pooled PostgreSQL connection used at runtime |
| `DIRECT_DATABASE_URL` | Direct PostgreSQL connection used by migrations |
| `AUTH_SECRET` | Auth.js session encryption secret |
| `BLOB_STORE_ID` | Injected by the connected private Blob store |
| `VERCEL_OIDC_TOKEN` | Injected and rotated by Vercel |

`NODE_ENV` is set by Vercel and should not be added manually.

## 4. Data preservation guarantees

Normal pushes and deployments cannot reinsert the entire database:

- The deploy path contains no `db:seed` call.
- `db:seed` refuses to run in production without an explicit override.
- `prisma migrate deploy` applies only pending migrations.
- The migration guard blocks the most common destructive SQL statements.
- `db:seed:identity` only upserts roles, permissions, and role-permission
  assignments.
- `db:restore` requires an explicit isolated restore database and refuses to
  target `DATABASE_URL`.

For an intentional destructive migration, the operator must review the SQL,
take a backup, and set `ALLOW_DESTRUCTIVE_MIGRATION=true` for that deployment
only.

## 5. Verification performed

| Check | Result |
| --- | --- |
| `pnpm typecheck` | Passed |
| `pnpm lint` | Passed |
| `pnpm test` | 128 passed, 0 failed |
| `pnpm test:integration` | 24 passed, 1 skipped (bootstrap already exists), 0 failed |
| `pnpm db:validate` | Prisma schema valid |
| `pnpm db:check` | No destructive SQL detected in 2 migrations |
| `pnpm db:seed:identity` | 26 permissions, 2 roles; no content rows changed |
| `pnpm build` | Production build succeeded; 39 routes generated |
| `pnpm smoke` against a local production build | All smoke checks passed |
| Playwright admin route review | 25 route loads, 0 failures, 0 instant-navigation console errors |
| `pnpm test:e2e` | 41 passed, 0 failed (desktop, mobile, admin, editor, accessibility, responsive, performance) |

The smoke test covered public pages, sitemap, robots, public APIs, admin
redirect, 404 handling, security headers, and the inquiry honeypot. The
Playwright review covered the dashboard, services, portfolio, inquiries, media,
users, roles, audit, and detail/edit routes. The accessibility suite waits for
finite entrance animations to settle before running axe, so a transient
mid-fade opacity is not reported as a contrast failure.

## 6. Remaining provider-specific tasks

These cannot be completed from the repository alone:

1. Create the managed PostgreSQL database and record the pooled and direct
   connection strings.
2. Create and connect a private Vercel Blob store.
3. Import the GitHub repository into Vercel and add the environment variables.
4. Run the first production deployment.
5. Run `pnpm db:seed:identity` once against the production database.
6. Create the first Super Admin with `pnpm admin:create`.
7. Remove the one-time `SUPER_ADMIN_*` values.
8. Run the smoke tests against the deployed origin.
9. Configure a monitoring log drain or provider SDK and alerts.
10. Enable provider backups or point-in-time recovery.

## 7. Known limitations

- Preview deployments skip migrations by design. If previews must have their
  own database, configure separate Preview environment variables.
- Existing local development media is not migrated to Vercel Blob. Re-upload
  production media through the admin Media Library.
- Vercel serverless functions have execution and request-size limits. The media
  upload flow validates images to 5 MB and the server action body limit is 6 MB.
- The current rate limiter is in-memory and per-instance. It is suitable for
  the MVP but should move to a shared store before high-traffic scaling.
- A destructive migration still requires an explicit operator decision and a
  fresh backup; the guard is a safety net, not a substitute for review.
- Rollback of a deployment that changed the schema requires backward-compatible
  migrations. Prefer additive migrations.

## 8. Final status

The codebase satisfies the MVP implementation and deployment-readiness work
described in `docs/PRODUCTION_READINESS.md` and `docs/VERCEL_DEPLOYMENT.md`.
The remaining work is account-level provisioning, the one-time production
bootstrap, monitoring, backups, and the post-deploy smoke test.
