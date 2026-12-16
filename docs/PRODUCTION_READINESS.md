# Production Readiness

This checklist documents the operational steps required before the MVP serves
live traffic. Code, migrations, tests, and scripts are in place; the remaining
provider-specific actions are called out explicitly so they are not assumed to
be complete.

## 1. Required production environment

| Variable | Requirement |
| --- | --- |
| `NODE_ENV` | `production` |
| `APP_URL` | Public HTTPS origin, for example `https://www.example.com`. Production validation rejects non-HTTPS public hosts (loopback hosts are allowed for local/CI production builds). Auth cookies become `Secure` only for an `https://` value. It must also be set during `next build` so canonical URLs, HSTS, and `upgrade-insecure-requests` are generated correctly. |
| `DATABASE_URL` | Pooled PostgreSQL connection string for a least-privilege application role, for example `postgresql://app:...@host:5432/company_site?schema=public`. |
| `DIRECT_DATABASE_URL` | Optional direct (non-pooled) PostgreSQL connection string used only by Prisma migrations. Recommended for Neon, Supabase, and other pooler-based providers. |
| `AUTH_SECRET` | At least 16 characters from a cryptographically secure source, for example `openssl rand -base64 48`. The placeholder value is rejected in production. |
| `BLOB_STORE_ID` | Injected when a private Vercel Blob store is connected to the project. Required for production media uploads. |
| `VERCEL_OIDC_TOKEN` | Injected and rotated automatically by Vercel when the Blob store is connected. Do not set it manually. |
| `BLOB_READ_WRITE_TOKEN` | Optional static token for local development or non-Vercel hosts. Prefer OIDC on Vercel. |

Never commit real values. `.env.example` contains placeholders only.

Do not run `pnpm admin:create` with bootstrap variables left in a long-lived
environment. Create the first Super Admin during setup, then remove
`SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_NAME`, and `SUPER_ADMIN_PASSWORD`.

## 2. Database migrations

Vercel builds never run migrations. Migrations are applied explicitly through
the manually dispatched, protected `Production database migrations` workflow
(`.github/workflows/production-migrations.yml`) or an operator command against
the direct production connection. Previews never migrate, and deployments
never run `db:seed`. This separates schema changes from `next build` so a
failed application build cannot follow a successful production migration.

1. Take a backup before every migration (section 3).
2. Review the SQL in `prisma/migrations/*/migration.sql` and confirm that it is
   additive/backward compatible, or that the destructive change has an
   approved data plan.
3. Validate the schema:

   ```bash
   pnpm db:validate
   ```

4. Apply migrations locally with `pnpm db:migrate`, then commit the generated
   migration. Production applies pending migrations with the protected
   workflow or `pnpm db:deploy`, never `migrate dev`:

   ```bash
   DIRECT_DATABASE_URL="postgresql://...direct..." pnpm db:deploy
   ```

5. Run `pnpm db:seed` only in development or CI. It refuses to run in
   production unless `ALLOW_PRODUCTION_SEED=true` is set explicitly. For a new
   production database, seed only identity and permissions:

   ```bash
   pnpm db:seed:identity
   ```

6. Verify counts and the application smoke tests before restoring traffic.

`scripts/check-migrations.mjs` rejects `DROP TABLE`, `DROP COLUMN`, `DROP
SCHEMA`, `DROP TYPE`, `DROP CONSTRAINT`, `DROP INDEX`, `DROP VIEW`, `DROP
SEQUENCE`, `DROP FUNCTION`, `DROP TRIGGER`, `TRUNCATE`, `DELETE FROM`,
`RENAME`, and column type changes during CI and the production migrations
workflow. An intentional destructive migration requires a reviewed data plan,
a fresh backup, and `ALLOW_DESTRUCTIVE_MIGRATION=true` on that specific
migration run.

To add a new field safely:

1. Change `prisma/schema.prisma`.
2. Run `pnpm db:migrate --name add_the_field` locally and review the SQL.
3. Make the field optional or give it a default when existing rows are present;
   add a separate backfill migration before making it required.
4. Commit the schema and migration on a release branch and verify CI is green.
5. Take a production backup and run the production migrations workflow from
   the release branch/ref with environment approval.
6. Merge and deploy the application. Existing rows are preserved.

Production must use a dedicated database role. Grant only the DML/DDL
privileges required for migrations and runtime queries.

Preview deployments must use a separate PostgreSQL database and separate
secrets. Production credentials must not be exposed to the Preview environment.

## 3. Backup and restore

Create a custom-format, compressed schema backup:

```bash
pnpm db:backup
```

`BACKUP_DIR` defaults to `./backups`, which is gitignored. Store backups
outside the application host and encrypt them at rest.

Restore into an isolated database (never the live database):

```bash
RESTORE_DATABASE_URL="postgresql://.../company_site_restore?schema=public" \
BACKUP_FILE="backups/company_site-public-....dump" \
pnpm db:restore
```

Rehearse a full restore and verify row counts with:

```bash
pnpm db:backup
pnpm db:restore:test
```

The rehearsal creates `${DATABASE_NAME}_restore_test`, restores the newest
dump, compares `Service`, `Project`, and `User` row counts, and removes the
temporary database. Run it before launch and after any schema migration.

Recommended production policy: nightly full backups, point-in-time recovery if
the provider supports it, 30-day retention, and a quarterly restore drill.

## 4. Error monitoring

`instrumentation.ts` registers Node.js process handlers and the
`onRequestError` hook. `lib/monitoring.ts` emits one structured JSON line per
server error:

```text
[monitoring] {"level":"error","timestamp":"...","scope":"request",...}
```

The event excludes request headers, cookies, form bodies, and known credential
patterns. Forward stdout/stderr to the hosting provider's log drain or replace
`reportServerError` with a provider SDK. Select and configure a monitoring
provider before launch; no external provider is assumed by this repository.

Recommended alerts:

- 5xx rate above the normal baseline
- database connection failures
- authentication failure spikes
- media storage write failures
- health-check failures

## 5. Deployment procedure

The repository is configured for Vercel through `vercel.json` and the
`vercel-build` script. See `docs/VERCEL_DEPLOYMENT.md` for the full runbook.

1. Confirm CI is green on the release commit.
2. Confirm the production environment contains all required variables.
3. Take a database backup.
4. Review the migration SQL. If the release includes migrations, run the
   manually dispatched, protected production migrations workflow from the
   release branch/ref after the backup, or run `pnpm db:deploy` with the direct
   production connection. Vercel builds do not run migrations.
5. Build and release the application. Vercel runs `pnpm vercel-build`, which
   generates Prisma Client, runs the destructive-migration guard, and builds
   `next build`. It never runs migrations or the seed.
6. Confirm TLS, the public host, and `APP_URL`.
7. Run the smoke tests (section 6).
8. Check monitoring for new 5xx errors and authorization failures.
9. Keep the previous deployment available for rollback. Database migrations
   must be backward compatible with the previous release so a rollback does not
   require reverting the schema.

## 6. Production smoke tests

Run the smoke test against the deployed origin:

```bash
SMOKE_BASE_URL="https://www.example.com" pnpm smoke
```

The script checks:

- every approved public page returns HTML with the expected content marker
- `/sitemap.xml` and `/robots.txt` are served and exclude admin routes
- `/api/v1/services` and `/api/v1/portfolio` return the documented envelope
- `/admin` redirects to `/admin/sign-in`
- unknown routes return 404
- CSP, `X-Content-Type-Options`, `X-Frame-Options`, and `X-Powered-By` headers
- the inquiry honeypot is accepted without creating data

It performs no destructive writes and does not require credentials.

## 7. Known blockers for a live launch

- A managed PostgreSQL instance and separate private Blob stores for
  Production and Preview must be provisioned and connected to the project.
- Preview must have its own database and secrets; production credentials must
  not be shared with Preview.
- The GitHub `production` environment must be protected with required reviewers
  and migration secrets, and `main` should require the CI workflow.
- A monitoring log drain or provider SDK must be selected; the repository only
  emits structured stdout/stderr events.
- Production database backups must be scheduled by the database provider; the
  scripts here implement the backup and rehearsal mechanics.
- The first Super Admin must be created once with `pnpm db:seed:identity` and
  `pnpm admin:create`, then the bootstrap variables must be removed.
