# FARDOF Company Website —> Final MVP Starter

FARDOF is a professional hybrid technology company website with a custom admin CMS,
portfolio/case studies, and inquiry management.

## Confirmed project decisions

- Company: FARDOF, a hybrid full-service technology company
- Brand: FARDOF, primary colour `#E50926`
- Design: Minimal light
- Scope: Scalable foundation, focused MVP
- Application: Next.js App Router full-stack
- Backend: Integrated into Next.js (Route Handlers / Server Actions)
- Database: PostgreSQL + Prisma ORM
- Language: TypeScript
- Architecture: Modular Monolith
- CMS: Custom CMS

## MVP goal

A prospective client can understand the company, explore services, inspect real project work and
case studies, and submit an inquiry. Authorized staff can manage website content, portfolio
projects, and incoming inquiries from the admin dashboard.

## MVP modules

1. Public company website
2. Services and solutions
3. **Portfolio and case studies (core MVP module)**
4. Contact and inquiry management
5. Secure admin authentication and authorization
6. Custom CMS
7. Basic SEO and audit logging

## Project structure

```text
src/
  app/              Next.js App Router routes, layouts, metadata, and Route Handlers
  components/       Reusable public and admin UI components
  modules/          Domain, application, infrastructure, and validation per module
  lib/              Shared server utilities, validation, security, media, and SEO
  types/            Ambient TypeScript declarations
  instrumentation.ts
  instrumentation-node.ts
  proxy.ts          Optimistic admin-route protection
prisma/             Schema, migrations, and seed data
e2e/                Playwright source, setup, fixtures, and specs
scripts/            Bootstrap, admin bootstrap, backup, restore, and smoke-test tools
docs/               Approved specifications and operational runbooks
public/             Static public assets
```

Application code lives under `src/`. Next.js configuration, Prisma configuration,
environment files, and package metadata stay at the repository root.

## Public routes

- `/` — Home
- `/about` — About company
- `/services` — Services
- `/services/[slug]` — Service detail
- `/portfolio` — Portfolio listing and category filters
- `/portfolio/[slug]` — Project detail / case study
- `/contact` — Contact and inquiry form

## Admin routes

- `/admin/sign-in`
- `/admin`
- `/admin/services`
- `/admin/portfolio`
- `/admin/portfolio/new`
- `/admin/portfolio/[id]/edit`
- `/admin/inquiries`

## Not in MVP

Customer portal, CRM automation, careers, newsletter automation, AI chatbot/agents,
multi-tenancy, microservices, complex drag-and-drop page builder.

## Quick start

1. Install Node.js LTS, pnpm, and PostgreSQL.
2. Extract this package.
3. Run `bash scripts/bootstrap.sh my-company-site`.
4. Copy `.env.example` to `.env` and set `DATABASE_URL` and `AUTH_SECRET`.
5. Install dependencies with `pnpm install`.
6. Create the database schema with `pnpm db:migrate`.
7. Load development content with `pnpm db:seed`.
8. Set `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_NAME`, and `SUPER_ADMIN_PASSWORD`, then run
   `pnpm admin:create` to create the first Super Admin. Remove the bootstrap values afterward.
9. Sign in at `/admin/sign-in`.
10. Follow `docs/DEVELOPMENT_PLAN.md` phase by phase.

## Database and quality commands

- `pnpm db:generate` — regenerate Prisma Client after schema changes
- `pnpm db:validate` — validate the Prisma schema
- `pnpm db:migrate` — create/apply a development migration
- `pnpm db:deploy` — apply reviewed migrations (production)
- `pnpm db:check` — block destructive migration SQL unless explicitly allowed
- `pnpm db:seed` — seed roles, permissions, services, categories, technologies, and sample projects (development/CI)
- `pnpm db:seed:identity` — idempotently seed only roles and permissions (safe for production)
- `pnpm admin:create` — create the first Super Admin from one-time environment values
- `pnpm test` — run unit tests
- `pnpm test:integration` — run PostgreSQL-backed integration tests against `DATABASE_URL`
- `pnpm test:e2e` — run Playwright visitor, admin, responsive, accessibility, and Core Web Vitals tests
- `pnpm test:e2e:report` — open the last Playwright HTML report
- `pnpm typecheck` — run strict TypeScript checking
- `pnpm lint` — run ESLint
- `pnpm build` — verify the production build
- `pnpm db:backup` — create a compressed custom-format schema dump in `backups/`
- `pnpm db:restore:test` — restore the newest dump into a throwaway database and compare row counts
- `pnpm smoke` — run read-only production smoke checks against `SMOKE_BASE_URL`

The E2E suite uses a dedicated `e2e` database schema, rebuilds it through the
reviewed migrations and seed, and refuses to run against `public`. It starts
`pnpm start` on port 3100, so run `pnpm build` first. See
`docs/PRODUCTION_READINESS.md` for backup, monitoring, deployment, and smoke
test requirements.

Prisma 7 uses the `prisma-client` generator and a PostgreSQL driver adapter. Generated
client code lives in `generated/prisma` and is not committed.

## Documentation

- `docs/PRODUCT_REQUIREMENTS.md` — scope and acceptance criteria
- `docs/ARCHITECTURE.md` — architecture and folder structure
- `docs/DATABASE_DESIGN.md` — database entities, relations, indexes
- `docs/API_CONTRACT.md` — public/admin API contracts
- `docs/ADMIN_CMS.md` — content and portfolio administration
- `docs/SECURITY.md` — security requirements
- `docs/ENVIRONMENT.md` — environment and secrets
- `docs/VERCEL_DEPLOYMENT.md` — GitHub → Vercel deployment, migrations, and data-safety runbook
- `docs/DEVELOPMENT_PLAN.md` — implementation sequence
- `docs/AI_DEVELOPMENT_WORKFLOW.md` — safe AI-assisted workflow
- `docs/PRODUCTION_READINESS.md` — migration, backup, monitoring, deployment, and smoke-test runbook
- `docs/FINAL_REPORT.md` — final project status, deployment setup, and remaining tasks

## Important

The public site, portfolio/case studies, inquiry management, admin CMS, media
upload, authentication/authorization, automated tests, SEO endpoints, security
headers, backup/restore tooling, and CI workflow are implemented. The Vercel
build command is configured in `vercel.json`, reviewed production migrations
run through the protected `Production database migrations` workflow instead of
the build, and production media uses a private Vercel Blob store. A managed PostgreSQL instance, Blob store, and
monitoring log drain must still be provisioned in the hosting account. Follow
`docs/VERCEL_DEPLOYMENT.md` before the first live launch and run the smoke tests
against the deployed origin.
# fardof-website
