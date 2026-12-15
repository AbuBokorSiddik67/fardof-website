# AGENTS.md — Company Website MVP

## 1. Project Overview

Build a professional, secure, maintainable, and production-ready website for a hybrid technology company working across:

- Software Engineering
- AI Engineering and Automation
- Cloud, DevOps, and Application Security

The primary business goals are to:

- Communicate the company's capabilities.
- Showcase services.
- Demonstrate real project work through a strong portfolio and case studies.
- Generate qualified client inquiries.
- Allow authorized staff to manage website content through a custom Admin CMS.

The project must follow the approved MVP requirements and professional software engineering practices.

Do not introduce features outside the approved MVP scope without approval.

## 2. Approved Technology Stack

Use the following approved technology stack:

- Language: TypeScript
- Framework: Next.js with App Router
- Frontend: React
- Styling: Tailwind CSS
- Backend: Next.js Route Handlers and Server Actions
- Database: PostgreSQL
- ORM: Prisma
- Architecture: Modular Monolith
- Validation: Zod
- Package Manager: pnpm

Use Next.js as a full-stack application.

Do not introduce a separate Express/Nest backend, another ORM, another database, or microservices for this MVP.

Do not introduce major dependencies without evaluating the existing architecture and explaining the reason.

## 3. Architecture Principles

Follow the approved Modular Monolith architecture.

Maintain clear separation between:

- Presentation Layer
- Application Layer
- Domain Layer
- Infrastructure Layer

Engineering principles:

- Separation of concerns
- Single responsibility principle
- Reusable components
- Clear module boundaries
- Maintainable and testable code
- Explicit data flow
- Consistent naming conventions
- Secure server-side operations
- Avoid unnecessary abstractions and overengineering

Route Handlers and Server Actions should act as transport layers. They should validate requests and call application-level functionality.

Do not put business logic directly inside UI components.

Do not access Prisma directly from client components.

## 4. Project Documentation and Development Rules

The `docs/` directory contains the approved project specifications.

Before implementing a feature:

1. Inspect the existing project structure.
2. Read the relevant project documentation.
3. Read the relevant engineering skill from `.agents/skills/`.
4. Understand existing code and dependencies.
5. Identify affected modules and potential side effects.
6. Plan significant architectural or database changes before implementation.

Important documentation:

- `docs/PRODUCT_REQUIREMENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/DATABASE_DESIGN.md`
- `docs/API_CONTRACT.md`
- `docs/ADMIN_CMS.md`
- `docs/SECURITY.md`
- `docs/ENVIRONMENT.md`
- `docs/DEVELOPMENT_PLAN.md`
- `docs/AI_DEVELOPMENT_WORKFLOW.md`

Never assume a file, dependency, API, database model, or feature exists. Verify it first.

Do not unnecessarily recreate, rename, delete, or overwrite existing files.

If project documentation conflicts, identify the conflict and ask for clarification rather than silently changing approved requirements.

## 5. Engineering Skills

Project-specific engineering skills are located at:

`.agents/skills/`

Available skills:

- frontend-engineering
- backend-engineering
- database-engineering
- software-architecture
- cybersecurity-engineering
- testing-quality-engineering
- devops-deployment
- engineering-workflow

Read and apply the relevant skill before performing its corresponding engineering task.

For tasks involving multiple engineering areas, use all relevant skills.

These skills supplement this file and the approved project documentation.

## 6. Frontend Engineering Rules

- Use TypeScript strictly.
- Follow Next.js App Router conventions.
- Use Server Components by default.
- Use Client Components only when interactivity requires them.
- Prefer reusable and maintainable React components.
- Maintain responsive layouts.
- Follow semantic HTML and accessibility best practices.
- Keep UI consistent with the existing brand identity.
- Avoid unnecessary client-side JavaScript.
- Maintain appropriate loading, empty, success, and error states.

### Approved Design Direction

- Existing company branding.
- Minimal and professional design.
- Light visual theme.
- Clean typography and spacing.
- Consistent component design.
- Mobile-first responsive behavior.

Do not redesign the existing brand identity without approval.

### Approved Public Routes

Follow the public routes defined in `PRODUCT_REQUIREMENTS.md`:

- `/` — Home
- `/about` — About
- `/services` — Services
- `/services/[slug]` — Service detail
- `/portfolio` — Portfolio listing and category filters
- `/portfolio/[slug]` — Project detail / Case study
- `/contact` — Contact and inquiry form

Do not independently add Solutions, Blog, Careers, Legal Pages, or other public sections as MVP requirements.

## 7. Backend Engineering Rules

- Keep business logic outside presentation components.
- Use Next.js Route Handlers and Server Actions appropriately.
- Follow the approved API contract under `/api/v1`.
- Validate all external inputs using Zod or equivalent.
- Use appropriate HTTP methods and status codes.
- Handle errors consistently.
- Never expose stack traces, secrets, password hashes, or internal database errors.
- Apply authentication and authorization to protected operations.
- Never trust client-provided roles, permissions, or user IDs.
- Keep secrets and privileged operations on the server.
- Avoid duplicate business logic.
- Use database transactions when multiple related writes must succeed or fail together.
- Implement pagination and bounded query parameters where required.

Follow `docs/API_CONTRACT.md`.

## 8. Database and Prisma Rules

PostgreSQL is the approved database.

Prisma is the approved ORM.

Follow `docs/DATABASE_DESIGN.md`.

### Before Database Implementation

1. Review the database design documentation.
2. Inspect the existing Prisma configuration.
3. Confirm PostgreSQL connection configuration.
4. Design models and relations carefully.
5. Define appropriate constraints and indexes.
6. Consider data integrity and deletion behavior.
7. Verify authentication adapter requirements.

### Database Rules

- Keep the Prisma schema organized and maintainable.
- Use migrations for schema changes.
- Review generated migration SQL before applying it.
- Test migrations against a clean development database.
- Never modify production data casually.
- Never commit real database credentials.
- Do not use destructive migration or database reset commands without explicit approval.
- Avoid unnecessary database queries.
- Handle pagination and filtering efficiently.
- Prefer archiving published business content over hard deletion.

The documented database design is a model specification, not a verified production-ready Prisma schema. Validate relations, adapter requirements, referential actions, indexes, and migrations before implementation.

Do not assume Prisma is already initialized. Inspect the project first.

## 9. Cybersecurity Rules

Security is a core MVP requirement, not an optional improvement.

Follow `docs/SECURITY.md`.

### Authentication

- Use a maintained authentication solution.
- Follow current official setup guidance for the selected solution.
- Protect admin sessions with secure, HTTP-only, same-site cookies.
- Require HTTPS in production.
- Do not implement custom password hashing or cryptography.
- Create the first Super Admin through a controlled setup process.
- Never expose public registration.

### Authorization

- Enforce permissions on the server for every protected read and mutation.
- Deny by default.
- Never trust role names or user IDs from the browser.
- Protect admin routes and API operations.
- Test direct URL and API access by unauthorized users.
- Separate publishing permission from ordinary content editing where practical.

### Input and Output Security

- Validate all inputs using Zod or equivalent.
- Use Prisma safely.
- Never construct raw SQL from untrusted strings.
- Render user-generated content safely.
- Do not execute arbitrary HTML, scripts, iframes, or unknown CMS blocks.
- Validate external URLs and prevent unsafe protocols.
- Apply rate limiting and spam protection to sensitive public endpoints.

### Secrets and Operations

- Never hardcode passwords, API keys, tokens, or credentials.
- Never expose secrets in frontend code.
- Keep secrets in environment variables or a secret manager.
- Use least-privilege database credentials.
- Configure security headers and an appropriate Content Security Policy.
- Keep dependencies updated and review security advisories.
- Audit sensitive admin actions.

### Portfolio Privacy

- Obtain permission before publishing client names, logos, screenshots, or confidential details.
- Never publish customer personal data, credentials, private repositories, or sensitive infrastructure.
- Label personal, internal, and concept projects accurately.
- Publish measurable outcomes only when supported by evidence.

## 10. Testing and Quality Engineering

- Write unit tests for important business logic and validation.
- Write integration tests for database-backed functionality.
- Write end-to-end tests for critical user journeys.
- Test authentication and authorization boundaries.
- Test public inquiry submission.
- Test portfolio category filtering.
- Test project publication and visibility rules.
- Test role and permission boundaries.
- Verify database-related behavior.
- Run linting and TypeScript checks.
- Fix regressions before considering a task complete.

Use testing tools appropriate to the existing project and explain new testing dependencies before adding them.

Do not claim a feature is tested unless the relevant tests were actually executed.

## 11. DevOps and Environment Rules

- Use environment variables for configuration.
- Maintain `.env.example` with placeholder values only.
- Never commit `.env` or real credentials.
- Keep development and production configurations separate.
- Ensure `.env` is included in `.gitignore`.
- Follow reproducible installation and build practices.
- Verify production build before deployment.
- Use reviewed database migrations for production.
- Configure database backups and test restoration.
- Configure error monitoring before production launch.
- Avoid unnecessary infrastructure complexity.

Follow `docs/ENVIRONMENT.md`.

## 12. Portfolio and Business Content Rules

Portfolio and Case Studies are core MVP features.

### Portfolio Listing

The `/portfolio` page must:

- Display published projects in a responsive grid.
- Show cover image, project title, short summary, category, and selected technology tags.
- Support category filtering.
- Show an appropriate empty state when no published projects match a filter.
- Highlight featured projects where configured.

Optional portfolio search may be added only if time and approved requirements permit.

### Project Detail

Each project may contain:

- Project name and unique slug
- Project type: CLIENT, INTERNAL, PERSONAL, or CONCEPT
- Category and short summary
- Project overview
- Problem / challenge
- Solution and engineering approach
- Key features and responsibilities
- Technology stack
- Cover image
- Ordered screenshot/gallery images with alt text
- Evidence-supported outcomes
- Optional live demo URL
- Optional public Git repository URL
- Featured status
- Publication status
- SEO title and description

Client name and logo may only be displayed when permission exists. Otherwise omit or anonymize them.

### Credibility Rules

Never fabricate:

- Clients
- Testimonials
- Company partnerships
- Project history
- Project results
- Performance metrics
- Business outcomes
- Logos or certifications

Clearly distinguish client projects, internal projects, personal projects, and concept projects.

Never publish credentials, private source code, customer data, or security-sensitive architecture.

## 13. Approved MVP Scope and Requirements

The approved MVP scope is defined by `docs/PRODUCT_REQUIREMENTS.md` and the related approved project specifications.

These documents are the source of truth. This section summarizes the scope and does not replace the detailed requirements.

### 13.1 Public Website

The approved public pages and routes are:

1. Home — `/`
2. About — `/about`
3. Services — `/services`
4. Service Detail — `/services/[slug]`
5. Portfolio — `/portfolio`
6. Project Detail / Case Study — `/portfolio/[slug]`
7. Contact — `/contact`

Follow the required content and behavior specified for each route in the PRD.

### 13.2 Homepage Requirements

Follow the approved homepage content order:

1. Header/navigation and primary contact CTA
2. Hero with clear value proposition
3. Trust indicators using only verifiable facts
4. Three service pillars:
   - Software Engineering
   - AI Engineering & Automation
   - Cloud, DevOps & Application Security
5. Featured Portfolio Projects (3–6 projects, only published and featured)
6. How we work
7. Why work with us
8. Contact CTA
9. Footer

Do not fabricate trust indicators, client logos, testimonials, or metrics.

### 13.3 Portfolio and Case Studies

Portfolio is an essential core MVP module.

Implement:

- Published project listing
- Category filtering
- Project detail / case-study pages
- Project types: CLIENT, INTERNAL, PERSONAL, CONCEPT
- Project challenge, solution, features, technology stack, and gallery
- Featured and publication status
- SEO metadata
- Accurate client privacy and project credibility rules

Follow the full portfolio requirements in `PRODUCT_REQUIREMENTS.md`.

### 13.4 Services

Implement:

- Published services listing
- Individual service detail pages
- Service name and unique slug
- Short summary and full description
- Optional icon/image
- Publication status
- Sort order
- SEO title and description

Public service pages must display published services only.

### 13.5 Contact and Inquiry Management

Implement:

- Public contact and inquiry form
- Name
- Email
- Subject
- Message
- Optional company
- Optional service selection
- Server-side validation
- Rate limiting and spam protection
- Database persistence
- Admin inquiry listing and detail
- Inquiry status management

Approved inquiry statuses:

- NEW
- IN_PROGRESS
- RESPONDED
- CLOSED
- SPAM

Record status changes with actor and timestamp.

### 13.6 Admin Dashboard and Custom CMS

The approved Admin CMS scope includes:

- Admin Overview / Dashboard
- Services management
- Portfolio project management
- Portfolio categories management
- Technology tags management
- Inquiry management
- Media Library, if media upload is included in the first release
- User and Role Management — Super Admin only
- Audit Log — Super Admin only

Follow `docs/ADMIN_CMS.md` and `docs/API_CONTRACT.md`.

Do not independently add Blog Management, Careers Management, newsletter management, or full CRM modules.

### 13.7 User Roles and Permissions

Start with the two approved roles:

**Super Admin**

- Full access to users, roles, permissions, settings, and audit log.
- Full access to approved admin functionality.

**Editor**

- Can manage services and portfolio content within assigned permissions.
- Publishing permission may be granted separately.
- Cannot manage users, roles, permissions, or security settings.

Do not add more roles unless actual approved workflows require them.

### 13.8 Functional Requirements

All functional requirements FR-01 through FR-18 in `PRODUCT_REQUIREMENTS.md` must be implemented.

Do not omit, rename, reinterpret, or simplify any requirement.

- FR-01: Public pages are responsive and accessible on mobile, tablet, and desktop.
- FR-02: Services and portfolio content come from PostgreSQL.
- FR-03: Only published content is visible publicly.
- FR-04: Service and project slugs are unique and URL-safe.
- FR-05: Portfolio listing supports category filtering.
- FR-06: Project detail pages render the full supplied case-study sections.
- FR-07: Visitors can submit an inquiry with name, email, subject, message, and optional service.
- FR-08: Validate all inputs on the server.
- FR-09: Apply rate limiting and spam protection to public inquiry submissions.
- FR-10: Admin routes and mutations require authentication.
- FR-11: Authorization is checked on the server for every protected operation.
- FR-12: Admins can create, edit, preview, publish/unpublish, feature/unfeature, and archive portfolio projects.
- FR-13: Admins can manage project categories and technology tags.
- FR-14: Admins can reorder gallery images and provide alt text.
- FR-15: Admins can manage services and inquiries.
- FR-16: Important admin actions are recorded in an audit log.
- FR-17: Pages support editable metadata and canonical URLs.
- FR-18: The app provides loading, empty, success, and error states.

### 13.9 Non-Functional Requirements

Implement the approved non-functional requirements:

- TypeScript strict mode
- Semantic HTML and keyboard navigation
- Aim for WCAG 2.2 AA
- Optimized images and fonts
- Server-side validation and authorization
- Reviewed database migrations
- Automated tests for critical flows
- Secrets never committed to Git
- Database backups and error monitoring before production launch

### 13.10 MVP Acceptance Criteria

The MVP is not complete until the approved acceptance criteria are satisfied:

- Visitors can navigate public pages on mobile and desktop.
- Published services and portfolio projects appear publicly.
- Draft and archived content do not appear publicly.
- Portfolio category filters work.
- Project detail pages display challenge, solution, features, technologies, and gallery where populated.
- Project type labels distinguish client work from personal, internal, and concept projects.
- Valid inquiries are saved and visible in admin.
- Unauthorized users cannot access admin pages or mutations.
- Editors cannot perform Super Admin-only actions.
- Admins can manage services, portfolio projects, and inquiry statuses.
- Critical public and admin flows have automated tests.
- Production build, migrations, and smoke tests pass.

### 13.11 Explicitly Excluded from Initial MVP

Do not implement the following unless explicitly approved later:

- Customer Portal
- CRM automation or a full CRM system
- Careers module
- Newsletter automation
- AI chatbot or AI agents
- Multi-tenancy
- Microservices architecture
- Complex drag-and-drop page builder

Do not confuse Inquiry Management with a full CRM system.

Do not add other pages, modules, or features merely because they are common on technology company websites.

## 14. API and Integration Rules

Follow `docs/API_CONTRACT.md`.

- Base API path: `/api/v1`.
- Use JSON.
- Validate requests using Zod.
- Use consistent success and error response structures.
- Use server-side authorization.
- Apply pagination and bounded query parameters.
- Return safe error messages.
- Never expose internal database details or stack traces.

Approved public API operations:

- GET `/services`
- GET `/services/:slug`
- GET `/portfolio`
- GET `/portfolio/:slug`
- POST `/inquiries`

Approved admin API operations are defined in the API contract.

These operations may use Route Handlers or server-only actions, but implementation must remain consistent and enforce permissions on the server.

Do not invent additional integrations or external services without approval.

## 15. Dependency Management

- Use pnpm.
- Inspect existing dependencies before adding packages.
- Prefer established and actively maintained packages.
- Avoid unnecessary dependencies.
- Explain why a new major dependency is needed.
- Do not change package manager without approval.
- Do not blindly upgrade existing dependencies.
- Review security advisories for dependencies.

## 16. AI-Assisted Development Rules

AI-generated code must meet the same engineering standards as manually written code.

The agent must:

- Understand existing code before modifying it.
- Read relevant project documentation and engineering skills.
- Follow the approved MVP scope.
- Explain important architectural decisions.
- Avoid generating unnecessary files.
- Avoid duplicating existing functionality.
- Verify imports, types, and dependencies.
- Check security implications.
- Run relevant checks after implementation.
- Never claim success without verification.

Do not generate large amounts of code without understanding the project requirements.

Do not silently invent missing requirements or change approved architecture.

## 17. Task Completion Requirements and Priorities

After completing a task, report:

1. What was implemented.
2. Which files were created or modified.
3. Important technical decisions.
4. Dependencies added or changed.
5. Tests and checks executed.
6. Any remaining issues or limitations.
7. Whether the task satisfies the relevant acceptance criteria.

If something cannot be verified, clearly state that it remains unverified.

### Engineering Priority Order

When making engineering decisions, follow this priority:

1. Correctness and security
2. Approved project requirements
3. Maintainability and architecture
4. Data integrity and reliability
5. Performance and accessibility
6. User experience
7. Development speed

Build a reliable product that satisfies the approved requirements, not merely code that appears to work.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
