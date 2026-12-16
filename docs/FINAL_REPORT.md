# Final Project Report

Date: 2026-12-16

## 1. Summary

The MVP is implemented and ready to be deployed from GitHub to Vercel. The
repository now contains:

- A working public website, portfolio/case-study module, services, inquiry
  management, and custom admin CMS.
- Server-side authentication, authorization, validation, rate limiting, audit
  logging, security headers, SEO endpoints, and error monitoring hooks.
- Automated unit, integration, and Playwright end-to-end tests.
- A GitHub Actions CI workflow.
- A Vercel build that checks migrations without applying them, plus a protected
  manual production migration workflow.
- A production-safe media storage adapter using a private Vercel Blob store,
  with a local filesystem fallback for development.
- Deployment runbooks and deployment-safety guards.
- An approved, reduced-motion-safe CSS animation and interaction layer across
  the seven public routes, shared shell, loading states, and contact form,
  verified in P2 quality assurance with no animation-related regressions.

No hosting account, PostgreSQL instance, Blob store, or monitoring provider is
provisioned by this repository. Those account-level steps are listed in
`docs/VERCEL_DEPLOYMENT.md`.

## 2. What was added or changed

### Animation plan (P0–P2)

Implemented and verified the approved `docs/ANIMATION.md` plan without adding
animation dependencies, route-wide exit choreography, lightboxes, carousels,
scroll effects, or new public sections.

- **Motion foundation:** added shared duration/easing tokens and a
  reduced-motion policy in `src/app/globals.css`. All movement uses
  transform/translate/scale or opacity; no animated filters or persistent
  `will-change` remain.
- **Homepage/hero:** replaced animated hero copy and pointer-driven parallax
  with a static, server-rendered hero and illustration. Critical copy and CTAs
  are immediately visible and never delayed by motion.
- **Header/footer:** added active navigation indicator and mobile menu
  entrances, color transitions, hover-capable gating, and preserved immediate
  focus outlines. Mobile menu Escape dismissal, focus return, and keydown
  listener cleanup were verified.
- **Loading/error states:** simplified `BrandLoading` to a restrained lockup
  fade and transform-based progress line; added shared `Skeleton` and
  `LoadingRegion` primitives with one polite busy status and `aria-hidden`
  placeholders; made `LoadingSpinner` reduced-motion aware. Loading loops stop
  when their components unmount.
- **Services/portfolio/case studies:** added shared card and button transitions,
  motion-safe hover lifts, `1.02` card-cover and gallery image zoom within
  preserved aspect-ratio frames, always-visible metadata, portfolio filter
  pending feedback via Next.js `useLinkStatus`, selective resolving-results
  fades, and arrow micro-motion.
- **Contact form:** added border-color-only field transitions with immediate
  focus rings, immediate invalid borders/field errors, opacity-only error
  banner entrance, `aria-busy`/disabled submitting feedback, reduced-motion-safe
  success panel/checkmark entrance, and focus moved to the success heading
  while preserving announcements, validation, and security boundaries.
- **Regression coverage:** added unit tests for motion classes and public
  components, plus Playwright coverage for focus rings, validation,
  submitting/success announcements, reduced motion, portfolio filters, mobile
  menu behavior, responsive overflow, axe accessibility, and performance
  budgets.
- **P2 verification:** all seven public routes were audited with
  `emulateMedia({ reducedMotion: "reduce" })`; keyboard focus visibility,
  touch hover gating, text/browser zoom, per-route CLS/LCP, idle rAF calls,
  infinite animations, persistent `will-change`, leftover loaders, and
  reduced-motion loading states were checked. No source changes were needed
  during P2 because no animation-related regression was found.

Animation plan files added or modified (uncommitted at report time):

- Added: `.agents/skills/animation-engineering/SKILL.md`, `docs/ANIMATION.md`,
  `src/components/forms/InquiryForm.test.tsx`,
  `src/components/public/PortfolioFilterLink.tsx`,
  `src/components/public/portfolio-motion.test.tsx`,
  `src/components/ui/Skeleton.tsx`, `src/components/ui/Skeleton.test.tsx`.
- Modified: `src/app/globals.css`, `src/app/(public)/page.tsx`,
  `src/app/(public)/services/page.tsx`,
  `src/app/(public)/services/[slug]/page.tsx`,
  `src/app/(public)/portfolio/page.tsx`,
  `src/app/(public)/portfolio/[slug]/page.tsx`,
  `src/app/(public)/contact/page.tsx`, `src/app/admin/(protected)/loading.tsx`,
  `src/components/layout/Header.tsx`, `src/components/layout/Footer.tsx`,
  `src/components/forms/InquiryForm.tsx`,
  `src/components/public/EmptyState.tsx`,
  `src/components/public/HeroVisual.tsx`,
  `src/components/public/HomeHero.tsx`,
  `src/components/public/ProjectCover.tsx`,
  `src/components/public/ProjectGallery.tsx`,
  `src/components/public/PublicProjectCard.tsx`,
  `src/components/ui/BrandLoading.tsx`,
  `src/components/ui/BrandLoading.test.tsx`,
  `src/components/ui/LoadingSpinner.tsx`,
  `src/components/ui/LoadingSpinner.test.tsx`,
  `src/components/ui/index.tsx`, `src/components/ui/index.test.tsx`,
  `e2e/accessibility.spec.ts`, `e2e/inquiry.spec.ts`,
  `e2e/public.spec.ts`, and `docs/FINAL_REPORT.md`.

### Vercel deployment

- Added `vercel.json` with:
  - Next.js framework preset
  - `pnpm install --frozen-lockfile`
  - `pnpm vercel-build` build command
- Added `vercel-build` to `package.json`:
  - `prisma generate`
  - migration safety check
  - `next build` (builds never apply migrations)
- Added the manually dispatched, protected `Production database migrations`
  workflow (`.github/workflows/production-migrations.yml`) for reviewed
  production migrations.
- Pinned Node.js `24.x` through `engines.node`.
- Added `DIRECT_DATABASE_URL` support for migrations while the runtime keeps
  using the pooled `DATABASE_URL`.
- Added `docs/VERCEL_DEPLOYMENT.md` with the full GitHub → Vercel runbook.

### Database safety and separated migration workflow

- Production migrations run `prisma migrate deploy` through the protected
  manual workflow or an explicit operator command, never during `next build`,
  and never use `prisma migrate dev`, `prisma db push`, or `prisma migrate
  reset`.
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
  migration locally, commit both, push, take a backup, run the protected
  production migrations workflow from the release branch, then merge/deploy
  the application. Existing rows are preserved.

### Production media storage

- Added `@vercel/blob` (2.9.0). This is the one new runtime dependency in this
  task; it is the Vercel-native private object store and avoids storing uploads
  on the ephemeral serverless filesystem.
- Updated `src/lib/media/storage.ts` to use private Blob storage when
  `BLOB_STORE_ID` or `BLOB_READ_WRITE_TOKEN` is configured, and the local
  `MEDIA_STORAGE_DIR` fallback otherwise.
- Production uploads on Vercel fail with a clear message when no Blob store is
  connected, instead of silently writing to an ephemeral filesystem.
- Media is served only through `/media/[...key]`, which validates the storage
  key, checks the persisted media record, and enforces visibility: assets
  referenced by currently published portfolio content are public, while
  unused, draft, archived, undisclosed, and future-dated assets return 404
  unless requested by an authenticated admin with `media.read` permission.
  Restricted and public responses use revalidating private/no-store cache
  headers rather than immutable caching.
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
- Updated `docs/PRODUCTION_READINESS.md` for the separated production migration
  workflow, the no-seed deploy rule, the destructive-migration guard, and Blob
  storage.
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
  next build
```

Builds never apply migrations. Reviewed production migrations are applied
separately through the manually dispatched, protected `Production database
migrations` workflow (`.github/workflows/production-migrations.yml`) or an
explicit operator command against the direct production connection, after a
backup. Previews never migrate and must use a separate database and Blob store
from Production.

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
| `pnpm lint` | Passed |
| `pnpm typecheck` | Passed |
| `pnpm test` | 142 passed, 0 failed |
| `pnpm test:integration` | 26 passed, 1 skipped (bootstrap already exists), 0 failed |
| `pnpm vercel-build` | Production build succeeded (no migrations applied) |
| `pnpm test:e2e` (all projects) | 47 passed, 0 failed (setup, public, guest-auth, mobile, admin, editor) |
| `pnpm smoke` against local production build | All 14 smoke checks passed |
| `pnpm db:validate` | Prisma schema valid |
| `pnpm db:check` | No destructive SQL detected in 2 migrations |

The animation P2 browser audit additionally recorded CLS `0` and LCP within the
existing budgets on all seven public routes, `0` idle `requestAnimationFrame`
calls after load, `0` infinite animations or leftover loaders after content
resolves, `0` persistent `will-change` elements, visible keyboard focus on all
routes, touch hover gating, and no active animations under reduced motion.
Delayed navigation confirmed loading skeletons announce politely, become static
under reduced motion, and stop animating when content resolves. The
accessibility suite waits for finite entrance animations to settle before
running axe so transient mid-fade opacity is not reported as a contrast
failure.

Earlier deployment, migration, seed, and admin route verification remains
valid because the animation work did not change database, migration, seed,
authentication, API, or deployment configuration.

## 6. Remaining provider-specific tasks

These cannot be completed from the repository alone:

1. Create the managed PostgreSQL database and record the pooled and direct
   connection strings.
2. Create and connect separate private Vercel Blob stores for Production and
   Preview.
3. Configure a separate Preview PostgreSQL database and Preview secrets so
   production credentials are never exposed to Preview.
4. Import the GitHub repository into Vercel and add the environment variables.
5. Configure the GitHub `production` environment with required reviewers and
   migration secrets, and require CI on `main`.
6. Apply the initial reviewed migrations via the production migrations workflow
   (or explicit operator command) after a backup.
7. Run the first production deployment.
8. Run `pnpm db:seed:identity` once against the production database.
9. Create the first Super Admin with `pnpm admin:create`.
10. Remove the one-time `SUPER_ADMIN_*` values.
11. Run the smoke tests against the deployed origin.
12. Configure a monitoring log drain or provider SDK and alerts.
13. Enable provider backups or point-in-time recovery.

## 7. Known limitations

- Preview deployments never migrate. They must be configured with their own
  PostgreSQL database, secrets, and private Blob store; do not share
  production credentials with Preview.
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
- The P2 200% text-only zoom overflow on `/contact` (81px, caused by the long
  unbreakable email line and footer CTA) is fixed with wrapping utilities in
  the contact sidebar and footer CTA. A Playwright regression test now verifies
  all public routes have zero horizontal overflow at 200% root font size at
  1280px.

## 8. Final status

The codebase satisfies the MVP implementation, deployment-readiness, and
approved Animation Plan (P0–P2) requirements described in
`docs/PRODUCTION_READINESS.md`, `docs/VERCEL_DEPLOYMENT.md`, and
`docs/ANIMATION.md`. All automated quality gates and animation QA checks pass;
no animation-related regressions remain. The remaining work is account-level
provisioning, the one-time production bootstrap, monitoring, backups, the
post-deploy smoke test.
