# Hybrid Technology Company Website — Final MVP Starter

A professional hybrid technology company website with a custom admin CMS, portfolio/case studies,
and inquiry management.

## Confirmed project decisions

- Company: Hybrid full-service technology company
- Brand: Existing branding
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
4. Configure `.env` and set `DATABASE_URL` and `AUTH_SECRET`.
5. Follow `docs/DEVELOPMENT_PLAN.md` phase by phase.

## Documentation

- `docs/PRODUCT_REQUIREMENTS.md` — scope and acceptance criteria
- `docs/ARCHITECTURE.md` — architecture and folder structure
- `docs/DATABASE_DESIGN.md` — database entities, relations, indexes
- `docs/API_CONTRACT.md` — public/admin API contracts
- `docs/ADMIN_CMS.md` — content and portfolio administration
- `docs/SECURITY.md` — security requirements
- `docs/ENVIRONMENT.md` — environment and secrets
- `docs/DEVELOPMENT_PLAN.md` — implementation sequence
- `docs/AI_DEVELOPMENT_WORKFLOW.md` — safe AI-assisted workflow

## Important

This is a project specification and bootstrap helper, not a completed application or a production-
ready Prisma schema. Implement and test authentication, authorization, schema migrations,
validation, storage, and deployment before production use.
