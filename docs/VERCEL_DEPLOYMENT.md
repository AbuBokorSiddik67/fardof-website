# Vercel Deployment Runbook

This runbook prepares the repository for a GitHub → Vercel deployment. The
Vercel build never modifies the database. Reviewed migrations are applied by a
separate, manually dispatched production workflow (or an explicit operator
command) after a backup. The deployment never runs the sample seed and never
deletes existing rows.

## 1. Prerequisites

- A GitHub repository containing this project.
- A Vercel account with permission to import repositories.
- A managed PostgreSQL database. Neon, Supabase, Prisma Postgres, or another
  provider with pooled and direct connection strings works.
- A private Vercel Blob store for production media uploads.
- Node.js 24 and pnpm 11 installed locally for the one-time admin bootstrap and
  optional backups.

## 2. Create the production database

1. Create an empty PostgreSQL database.
2. Copy two connection strings:
   - **Pooled** connection: used by the application at runtime (`DATABASE_URL`).
   - **Direct** connection: used by migrations (`DIRECT_DATABASE_URL`). On
     providers without a pooler, set only `DATABASE_URL`.
3. Include the schema parameter if the provider requires it, for example
   `?schema=public`. Keep SSL enabled as required by the provider.
4. Use a dedicated application role. It needs the DDL privileges required by
   migrations plus normal DML privileges. Do not use a superuser for runtime
   queries.

## 3. Create the Blob store

1. In Vercel, open the project's **Storage** tab and create a **Blob** store
   for **Production** with **Private** access.
2. Create and connect a separate private Blob store for **Preview** if preview
   deployments are enabled, so preview uploads and deletes cannot modify
   production media.
3. Connect the production store to **Production** only. Connect the preview
   store to **Preview** only.
4. Vercel injects `BLOB_STORE_ID` and `VERCEL_OIDC_TOKEN` when a store is
   connected. Do not add or edit those values manually.

Existing media in the local `storage/` directory is not uploaded to Blob. Add
production media through the admin Media Library after the first deploy.

The application uploads with private access and will not fall back to public
Blob URLs. If a connected store is Public, uploads are rejected; create a
Private Blob store and connect it to the matching environment instead.

## 4. Import the repository into Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repository.
2. Framework preset: **Next.js** (also pinned in `vercel.json`).
3. Install command: `pnpm install --frozen-lockfile` (pinned in `vercel.json`).
4. Build command: `pnpm vercel-build` (pinned in `vercel.json`).
5. Node.js version: **24.x** (pinned by `engines.node` in `package.json`).
6. Add the environment variables below for **Production**. Configure a
   separate Preview PostgreSQL database, separate Preview secrets, and a
   separate Preview Blob store. Production secrets must never be exposed to
   Preview. In particular, do not share `DATABASE_URL`,
   `DIRECT_DATABASE_URL`, `AUTH_SECRET`, or Blob credentials with Preview.

| Variable | Production value |
| --- | --- |
| `APP_URL` | `https://your-production-domain.com` (must be final HTTPS origin; production validation rejects non-HTTPS public hosts) |
| `DATABASE_URL` | Pooled PostgreSQL connection string |
| `DIRECT_DATABASE_URL` | Direct PostgreSQL connection string (recommended) |
| `AUTH_SECRET` | `openssl rand -base64 48` output; never reuse the placeholder |
| `BLOB_STORE_ID` | Injected by the connected private Blob store |
| `VERCEL_OIDC_TOKEN` | Injected and rotated by Vercel |

Do not add `NODE_ENV`; Vercel sets it to `production`.

Set `APP_URL` before the first build because canonical URLs, HSTS, and
`upgrade-insecure-requests` are generated at build time. If the domain changes,
update `APP_URL` and redeploy.

## 5. Production migrations workflow

Production migrations are deliberately separated from `next build` so a
migration can never run and then leave production with a changed schema if the
application build fails. Previews never run migrations.

Create a GitHub Actions environment named `production` and configure:

- required reviewers / deployment protection for the environment,
- environment secrets `DATABASE_URL` and/or `DIRECT_DATABASE_URL` pointing to
  the production database (prefer the direct connection for migrations).

The manually dispatched workflow is
`.github/workflows/production-migrations.yml`. It:

1. requires the confirmation input `migrate-production`,
2. runs `pnpm db:validate`,
3. runs `pnpm db:check`,
4. shows `prisma migrate status`,
5. applies pending migrations with `prisma migrate deploy`.

Before running it:

1. Take or verify a database backup/snapshot (see section 8).
2. Review every SQL file in `prisma/migrations/*/migration.sql`.
3. Confirm migrations are additive/backward compatible with the currently
   serving deployment, or have an approved data plan.

For the initial production database, apply the reviewed migrations before the
first application deployment:

```bash
DIRECT_DATABASE_URL="postgresql://...direct..." pnpm db:deploy
```

or run the `Production database migrations` workflow from the release branch.

For later releases, run the workflow from the release branch/ref before
merging and deploying code that depends on the new schema. Use expand-and-
contract migrations: add nullable/defaulted columns first, backfill in a
separate migration, and remove old fields only after the previous application
version is retired.

## 6. Vercel build and first deployment

Vercel runs:

```text
pnpm install --frozen-lockfile
pnpm vercel-build
  prisma generate
  node scripts/check-migrations.mjs
  next build
```

The build does not run `prisma migrate deploy` and never runs `prisma db seed`.
Existing services, projects, inquiries, media records, users, and audit events
are preserved. Because migrations run separately, a failed application build
leaves the production schema unchanged.

For the first deployment:

1. Ensure the initial migrations have been applied (section 5).
2. Import/connect the repository in Vercel and confirm production variables.
3. Deploy from a clean, CI-green commit on `main`.
4. Complete the one-time admin bootstrap in section 7.
5. Run the post-deployment checks in section 9.

## 7. One-time admin bootstrap

The database starts with no roles, permissions, or users. After the first
successful deployment, run these commands locally against the production
database. Use the **direct** connection string for the bootstrap.

```bash
# 1. Seed only roles, permissions, and their assignments.
DATABASE_URL="postgresql://...direct..." pnpm db:seed:identity

# 2. Create the first Super Admin. Use a strong one-time password.
DATABASE_URL="postgresql://...direct..." \
SUPER_ADMIN_EMAIL="admin@example.com" \
SUPER_ADMIN_NAME="First Super Admin" \
SUPER_ADMIN_PASSWORD="a-strong-one-time-password" \
pnpm admin:create
```

Do not put `SUPER_ADMIN_*` variables into long-lived Vercel environment
variables. Remove them from your shell or local `.env` after the account is
created, then sign in at `/admin/sign-in`.

## 8. Adding a database field later

1. Edit `prisma/schema.prisma`.
2. Create and review the migration locally:

   ```bash
   pnpm db:migrate --name add_the_field
   ```

3. For a table with existing rows, add the column as optional or with a
   default. Backfill data in a separate migration, then make it required.
4. Commit `prisma/schema.prisma` and the new
   `prisma/migrations/*/migration.sql`.
5. Push the release branch and confirm CI is green.
6. Take a production backup/snapshot.
7. Run the `Production database migrations` workflow from that release
   branch/ref and wait for approval/completion.
8. Merge and deploy the application through Vercel.

Never use `prisma db push` or `prisma migrate reset` against production.
`pnpm db:migrate` is a development command.

## 9. Data safety rules

- Deploys do not run `prisma migrate deploy`; only the explicit production
  migrations workflow/service runs it, and only applies pending migrations.
- Deploys never run `prisma db seed`.
- `pnpm db:seed` refuses to target production unless
  `ALLOW_PRODUCTION_SEED=true` is set deliberately.
- `pnpm db:seed:identity` is idempotent and touches only roles, permissions, and
  role-permission assignments.
- `scripts/check-migrations.mjs` blocks destructive SQL including `DROP
  TABLE/COLUMN/SCHEMA/TYPE/CONSTRAINT/INDEX/VIEW/SEQUENCE/FUNCTION/TRIGGER`,
  `TRUNCATE`, `DELETE FROM`, `RENAME`, and column type changes during CI and
  the production migrations workflow. An intentional destructive change needs
  a backup, a reviewed data plan, and `ALLOW_DESTRUCTIVE_MIGRATION=true` on that
  specific migration run.
- Take a provider snapshot or run `pnpm db:backup` before risky releases.
- Keep migrations backward compatible with the previous deployment so a
  rollback does not require reverting the schema.

## 10. Post-deployment verification

```bash
SMOKE_BASE_URL="https://your-production-domain.com" pnpm smoke
```

Also verify in a browser:

1. Public pages render and portfolio category filters work.
2. `/admin` redirects to `/admin/sign-in` when signed out.
3. The Super Admin can sign in.
4. Media upload succeeds and the image renders from `/media/...` in the admin
   library.
5. Unpublished/unused media returns 404 to anonymous visitors and 200 to an
   authenticated admin with media read permission.
6. Submitting the contact form creates an inquiry visible in the admin.
7. Create a service, publish it, and confirm it appears on `/services`.
8. Check Vercel logs for 5xx errors and `[monitoring]` events.

## 11. Rollback

1. Promote the previous deployment in Vercel.
2. If the release added a migration, the previous code must still work with the
   new schema. Prefer additive, backward-compatible migrations.
3. Restore from a provider snapshot only when a destructive change requires it.
4. Redeploy after restoring so the application and schema match.

## 12. Deployment checklist

- [ ] Production database created; pooled and direct URLs recorded.
- [ ] Separate Preview database and Preview secrets configured; production
      secrets are not exposed to Preview.
- [ ] Private Production Blob store connected; Preview uses a separate store.
- [ ] `APP_URL`, `DATABASE_URL`, `DIRECT_DATABASE_URL`, and `AUTH_SECRET` set.
- [ ] GitHub environment `production` protected with required reviewers and
      migration secrets.
- [ ] GitHub `main` branch protection requires the CI workflow.
- [ ] Initial migrations applied after backup verification.
- [ ] First production deployment succeeded.
- [ ] `pnpm db:seed:identity` run once.
- [ ] First Super Admin created and bootstrap variables removed.
- [ ] Smoke tests pass against the production origin.
- [ ] Monitoring log drain or alerting selected.
- [ ] Provider backups or point-in-time recovery enabled and restore rehearsed.
