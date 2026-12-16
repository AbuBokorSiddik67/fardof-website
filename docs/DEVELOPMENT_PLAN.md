# Development Plan — Final MVP

Work in sequence. Finish and verify each phase before moving forward.

## Phase 0 — Foundation
- [ ] Create Next.js App Router project with TypeScript and Tailwind.
- [ ] Enable strict TypeScript and ESLint.
- [ ] Configure environment validation.
- [ ] Set up PostgreSQL and Prisma.
- [ ] Add `.env.example` and verify `.env` is ignored.
- [ ] Set up Git repository and initial commit.

**Done when:** app runs, DB connection works, lint/type-check/build pass.

## Phase 1 — Design system and public shell
- [ ] Apply existing logo, brand colors, and typography.
- [ ] Build responsive header and footer.
- [ ] Build reusable buttons, containers, cards, typography, and form controls.
- [ ] Build homepage layout with featured portfolio section.
- [ ] Build About, Services, Portfolio, and Contact page shells.
- [ ] Add responsive states and keyboard accessibility.

**Done when:** the public site has a consistent responsive visual foundation.

## Phase 2 — Database and domain modules
- [ ] Finalize Prisma schema and review all relations/indexes.
- [ ] Add auth adapter models required by selected auth implementation.
- [ ] Create and commit initial migration.
- [ ] Seed development data: services, project categories, technologies, sample projects.
- [ ] Implement service module.
- [ ] Implement portfolio module: project, category, technology, gallery.
- [ ] Implement public queries that return published content only.

**Done when:** public pages can fetch services and published portfolio content from PostgreSQL.

## Phase 3 — Public content and inquiry
- [ ] Build dynamic Services list/detail pages.
- [ ] Build Portfolio grid with category filtering.
- [ ] Build Project detail/case-study page.
- [ ] Display project type accurately (client/personal/internal/concept).
- [ ] Add gallery with optimized images and alt text.
- [ ] Add contact form with server-side validation.
- [ ] Add rate limiting and spam protection.
- [ ] Save inquiries to database and test success/error states.

**Done when:** visitors can inspect published work and submit inquiries.

## Phase 4 — Authentication and authorization
- [ ] Select and configure maintained authentication.
- [ ] Create first Super Admin securely.
- [ ] Implement server-side role/permission checks.
- [ ] Protect admin layouts and every mutation.
- [ ] Test unauthenticated and unauthorized access.

**Done when:** unauthorized users cannot read or mutate protected admin data.

## Phase 5 — Admin CMS and portfolio management
- [ ] Build admin navigation and dashboard.
- [ ] Build service CRUD and publishing.
- [ ] Build portfolio project create/edit/list/preview.
- [ ] Add category and technology management.
- [ ] Add cover image and ordered gallery management.
- [ ] Add project type, featured flag, demo/repository links, SEO fields.
- [ ] Add publish/unpublish/archive workflow.
- [ ] Build inquiry list/detail/status update.
- [ ] Add audit events for publishing and inquiry status changes.
- [ ] Revalidate public routes after content updates.

**Done when:** authorized staff can manage website content and portfolio without editing code.

## Phase 6 — QA and production readiness
- [x] Unit tests for validation and business rules.
- [x] Integration tests for database-backed use cases.
- [x] Playwright tests for visitor, portfolio filter, inquiry, and admin workflows.
- [x] Test role/permission boundaries.
- [x] Check mobile layout, keyboard navigation, and accessibility.
- [x] Add metadata, sitemap, robots, canonical URLs, and social previews.
- [x] Optimize images/fonts and measure Core Web Vitals.
- [x] CI: lint, typecheck, tests, build.
- [ ] Configure production secrets, deploy migrations, backups, monitoring.
  - [x] Document required production variables and secret handling.
  - [x] Review both migrations for destructive statements and confirm they are applied.
  - [x] Add backup, isolated restore, and restore-rehearsal scripts; verify row counts.
  - [x] Add sanitized structured error logging and Next.js error hooks.
  - [x] Configure the Vercel build, separated production migration workflow, private Blob media storage, and deployment runbook.
  - [ ] Provision the managed PostgreSQL database, private Blob store, monitoring log drain, alerting, and scheduled backups in the Vercel/database accounts.
- [x] Run production smoke tests.
  - [x] Verify all smoke checks against a local production build.
  - [ ] Run the smoke suite against the deployed production origin after provisioning.

**Done when:** acceptance criteria in `PRODUCT_REQUIREMENTS.md` pass. Automated
verification is complete; a live production launch remains blocked on the
provider-specific items above. See `docs/PRODUCTION_READINESS.md`.

## First 12 tasks to start

1. Create repository and Next.js application.
2. Run `scripts/bootstrap.sh`.
3. Configure PostgreSQL and `.env`.
4. Initialize Prisma and verify connection.
5. Apply brand identity and design tokens.
6. Build header/footer and homepage shell.
7. Build static Portfolio grid and project detail UI using honest sample content.
8. Finalize Project, ProjectCategory, Technology, ProjectImage models.
9. Seed development portfolio data with correct project-type labels.
10. Implement public portfolio list/detail queries.
11. Implement inquiry submission.
12. Implement authentication before protected admin mutations.

## Scope discipline

Do not add customer portal, CRM, careers, newsletter automation, AI chatbot, complex drag-and-drop
builder, or microservices to this MVP. Complete the public website, portfolio, CMS, and inquiry flow.
