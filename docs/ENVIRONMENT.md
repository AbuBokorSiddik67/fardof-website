# Environment Configuration

Copy `.env.example` to `.env` for local development.

```dotenv
NODE_ENV=development
APP_URL=http://localhost:3000
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
AUTH_SECRET="replace-with-a-long-random-secret"
```

`DATABASE_URL` is the runtime connection. On serverless Postgres providers it
should be the pooled connection string. `DIRECT_DATABASE_URL` is optional and
is used only by Prisma migrations; when it is unset, migrations fall back to
`DATABASE_URL`.

## Admin authentication setup

Authentication uses Auth.js with a credentials provider and an encrypted
HTTP-only session cookie. There is no public registration.

1. Apply the reviewed migrations and seed the identity records:

   ```bash
   pnpm db:deploy
   pnpm db:seed
   ```2. Set the one-time bootstrap values in your local shell or `.env`:

   ```dotenv
   SUPER_ADMIN_EMAIL="admin@example.com"
   SUPER_ADMIN_NAME="First Super Admin"
   SUPER_ADMIN_PASSWORD="a-strong-one-time-password"
   ```

3. Create the first Super Admin:

   ```bash
   pnpm admin:create
   ```

4. Remove `SUPER_ADMIN_PASSWORD` (and the other bootstrap values) from `.env`
   after the account exists, then sign in at `/admin/sign-in`.

The bootstrap command refuses to run if a Super Admin already exists, if the
email is already registered, or if the `SUPER_ADMIN` role has not been seeded.
Generate `AUTH_SECRET` with a cryptographically secure random source, for
example `openssl rand -base64 32`. Production must use HTTPS so Auth.js sets
secure session cookies.

For a production database, seed only the identity and permission records:

```bash
pnpm db:seed:identity
```

That command is idempotent and never inserts or overwrites services, portfolio
projects, categories, technologies, inquiries, or media. The full
`pnpm db:seed` command is intended for development and CI; it refuses to run
when `NODE_ENV=production` unless `ALLOW_PRODUCTION_SEED=true` is set
explicitly.

## Media storage

Admin image uploads use Vercel Blob in production and a private local directory
as the development fallback:

```dotenv
# Local development only
MEDIA_STORAGE_DIR="./storage/media"

# Vercel: connect a private Blob store to the project.
# BLOB_STORE_ID and VERCEL_OIDC_TOKEN are injected automatically.
# BLOB_READ_WRITE_TOKEN is only needed for local use or non-Vercel hosts.
```

- When a Blob store is configured, uploads, reads, and deletes use private
  Vercel Blob objects. Media is served only through `/media/[...key]`, which
  validates the storage key, checks the persisted media record, and enforces
  visibility. Assets referenced by currently published portfolio content are
  public; unused, draft, archived, undisclosed, and future-dated assets require
  an authenticated admin with `media.read`.
- When no Blob store is configured, files are written to
  `<project>/storage/media`, which is gitignored. This fallback must not be used
  on Vercel because the function filesystem is not persistent.
- Uploads are validated by content signature and size on the server. SVG is
  rejected because it can carry executable content.
- Production builds require an HTTPS `APP_URL` outside loopback hosts; Preview
  deployments must use a separate Blob store and database from Production.

## Database migrations

Vercel builds do not apply migrations. Review migration SQL, take a backup,
and apply pending migrations through the protected production migrations
workflow (`.github/workflows/production-migrations.yml`) or explicitly with
`DIRECT_DATABASE_URL="postgresql://...direct..." pnpm db:deploy` before
deploying code that depends on the new schema. See
`docs/VERCEL_DEPLOYMENT.md` for the release sequence.

## Automated test configuration

Integration tests read `DATABASE_URL` and write real rows. Run them against a
development database only.

Playwright derives an isolated `e2e` schema from `DATABASE_URL` and refuses to
run against `public`. Override only when the schema is still isolated:

```dotenv
# E2E_DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=e2e"
# E2E_BASE_URL="http://127.0.0.1:3100"
# E2E_PORT=3100
```

`pnpm test:e2e` rebuilds the E2E schema with migrations and seed data, creates
deterministic Super Admin and Editor accounts, writes browser storage state to
the gitignored `e2e/.auth/`, and starts the production server. Build first with
`pnpm build`.

## Backup and smoke-test configuration

```dotenv
# BACKUP_DIR="./backups"
# BACKUP_FILE="backups/company_site-public-....dump"
# RESTORE_DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/company_site_restore?schema=public"
# RESTORE_TEST_DATABASE="company_site_restore_test"
# SMOKE_BASE_URL="https://www.example.com"
```

`pnpm db:backup` writes to the gitignored `backups/` directory by default.
`pnpm db:restore` requires an explicit isolated `RESTORE_DATABASE_URL` and
refuses to target the `DATABASE_URL` database. `pnpm db:restore:test` creates a
throwaway database, restores the newest dump, compares row counts, and removes
the database. `pnpm smoke` is read-only, needs no credentials, and targets
`SMOKE_BASE_URL` (falling back to `APP_URL`).

## Rules

- `.env` must be in `.gitignore`.
- Commit only `.env.example` with placeholders.
- Only intentionally browser-visible values may use `NEXT_PUBLIC_`.
- Never expose database URLs, auth secrets, email keys, or storage credentials to client code.
- Validate required environment variables at startup.
- Add email, object storage, analytics, and monitoring variables only after selecting those providers.
