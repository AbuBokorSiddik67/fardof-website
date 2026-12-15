# Vercel Deployment Runbook

This runbook prepares the repository for a GitHub → Vercel deployment. The
Vercel build applies reviewed database migrations automatically, never runs the
sample seed, and never deletes existing rows.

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

1. In Vercel, open the project's **Storage** tab and create a **Blob** store.
2. Choose **Private** access.
3. Connect the store to the project for **Production** and **Preview** (and
   **Development** if you want to test uploads locally).
4. Vercel injects `BLOB_STORE_ID` and `VERCEL_OIDC_TOKEN`. Do not add or edit
   those values manually.

Existing media in the local `storage/` directory is not uploaded to Blob. Add
production media through the admin Media Library after the first deploy.

## 4. Import the repository into Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repository.
2. Framework preset: **Next.js** (also pinned in `vercel.json`).
3. Install command: `pnpm install --frozen-lockfile` (pinned in `vercel.json`).
4. Build command: `pnpm vercel-build` (pinned in `vercel.json`).
5. Node.js version: **24.x** (pinned by `engines.node` in `package.json`).
6. Add the environment variables below for **Production**. Add a separate
   database and secrets for **Preview** if previews should not touch the
   production database.

| Variable | Production value |
| --- | --- |
| `APP_URL` | `https://your-production-domain.com` (must be final HTTPS origin) |
| `DATABASE_URL` | Pooled PostgreSQL connection string |
| `DIRECT_DATABASE_URL` | Direct PostgreSQL connection string (recommended) |
| `AUTH_SECRET` | `openssl rand -base64 48` output; never reuse the placeholder |
| `BLOB_STORE_ID` | Injected by the connected Blob store |
| `VERCEL_OIDC_TOKEN` | Injected and rotated by Vercel |

Do not add `NODE_ENV`; Vercel sets it to `production`.

Set `APP_URL` before the first build because canonical URLs, HSTS, and
`upgrade-insecure-requests` are generated at build time. If the domain changes,
update `APP_URL` and redeploy.

## 5. First deployment

Vercel runs:

```text
pnpm install
pnpm vercel-build
  prisma generate
  node scripts/check-migrations.mjs
  node scripts/deploy-migrations.mjs
  next build
```

`scripts/deploy-migrations.mjs` runs `prisma migrate deploy` only when
`VERCEL_ENV=production`. Preview deployments skip migrations. The build never
runs `prisma db seed`, so existing services, projects, inquiries, media records,
users, and audit events are preserved.

If a migration fails, the deployment fails and the previous deployment remains
live. Fix the migration locally, review the SQL, commit it, and push again.

## 6. One-time admin bootstrap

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

## 7. Adding a database field later

1. Edit `prisma/schema.prisma`.
2. Create and review the migration locally:

   ```bash
   pnpm db:migrate --name add_the_field
   ```

3. For a table with existing rows, add the column as optional or with a
   default. Backfill data in a separate migration, then make it required.
4. Commit `prisma/schema.prisma` and the new
   `prisma/migrations/*/migration.sql`.
5. Push to GitHub. The production build checks and applies the migration
   automatically. Existing rows stay in place.

Never use `prisma db push` or `prisma migrate reset` against production.
`pnpm db:migrate` is a development command.

## 8. Data safety rules

- Deploys run `prisma migrate deploy`, which only applies pending migrations.
- Deploys never run `prisma db seed`.
- `pnpm db:seed` refuses to target production unless
  `ALLOW_PRODUCTION_SEED=true` is set deliberately.
- `pnpm db:seed:identity` is idempotent and touches only roles, permissions, and
  role-permission assignments.
- `scripts/check-migrations.mjs` blocks `DROP TABLE`, `DROP COLUMN`, `DROP
  SCHEMA`, `TRUNCATE`, and `DELETE FROM` during CI and Vercel builds. An
  intentional destructive change needs a backup, a reviewed data plan, and
  `ALLOW_DESTRUCTIVE_MIGRATION=true` on that deployment.
- Take a provider snapshot or run `pnpm db:backup` before risky releases.
- Keep migrations backward compatible with the previous deployment so a
  rollback does not require reverting the schema.

## 9. Post-deployment verification

```bash
SMOKE_BASE_URL="https://your-production-domain.com" pnpm smoke
```

Also verify in a browser:

1. Public pages render and portfolio category filters work.
2. `/admin` redirects to `/admin/sign-in` when signed out.
3. The Super Admin can sign in.
4. Media upload succeeds and the image renders from `/media/...`.
5. Submitting the contact form creates an inquiry visible in the admin.
6. Create a service, publish it, and confirm it appears on `/services`.
7. Check Vercel logs for 5xx errors and `[monitoring]` events.

## 10. Rollback

1. Promote the previous deployment in Vercel.
2. If the release added a migration, the previous code must still work with the
   new schema. Prefer additive, backward-compatible migrations.
3. Restore from a provider snapshot only when a destructive change requires it.
4. Redeploy after restoring so the application and schema match.

## 11. Deployment checklist

- [ ] Production database created; pooled and direct URLs recorded.
- [ ] Private Blob store connected.
- [ ] `APP_URL`, `DATABASE_URL`, `DIRECT_DATABASE_URL`, and `AUTH_SECRET` set.
- [ ] GitHub repository imported into Vercel.
- [ ] First production deployment succeeded and migrations applied.
- [ ] `pnpm db:seed:identity` run once.
- [ ] First Super Admin created and bootstrap variables removed.
- [ ] Smoke tests pass against the production origin.
- [ ] Monitoring log drain or alerting selected.
- [ ] Provider backups or point-in-time recovery enabled.
