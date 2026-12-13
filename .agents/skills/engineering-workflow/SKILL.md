---
name: engineering-workflow
description: Coordinate disciplined software delivery from requirements through planning, implementation, review, testing, and documentation. Use at the start of a feature, bug fix, refactor, or multi-step engineering task.
---

# Engineering Workflow

## Project context
This is a focused MVP for a hybrid full-service technology company. The public website includes Home, About, Services, Portfolio/Case Studies, and Contact. Portfolio is an essential trust-building feature, not optional. The project also includes a custom admin CMS and inquiry management.

The selected baseline is TypeScript, Next.js App Router full-stack, PostgreSQL, Prisma, and Modular Monolith architecture. Confirm the actual repository and docs before relying on this baseline.

## Delivery workflow
### 1. Understand
- Restate the requested outcome and acceptance criteria.
- Read relevant README and docs before implementation.
- Inspect the current code and git status.
- Identify unknowns, dependencies, risks, and out-of-scope work.
- Ask one focused clarification when a missing decision blocks safe progress.

### 2. Plan
- Break work into small, reviewable tasks.
- Identify affected frontend, backend, database, security, and test areas.
- Define files/modules likely to change.
- Identify migration, dependency, and deployment implications.
- Present the plan before broad or destructive changes.

### 3. Implement
- Make the smallest complete change that satisfies acceptance criteria.
- Follow existing conventions and relevant project skills.
- Avoid unrelated refactors and speculative features.
- Preserve user changes and existing data.
- Ask before adding dependencies, changing architecture, deleting data, or modifying production configuration.

### 4. Verify
- Run focused tests and checks.
- Inspect the diff for accidental changes, secrets, generated files, and regressions.
- Verify authorization and validation for server-side features.
- Do not claim unrun tests or unverified behavior.

### 5. Document and report
- Update docs when requirements, architecture, API contracts, database design, environment, or security behavior changes.
- Report what changed, why, files affected, checks run, results, and remaining risks.
- Separate completed work from suggested future work.

## Project-specific product rules
- Keep the MVP focused on the agreed public pages, portfolio/case studies, contact inquiries, admin CMS, and inquiry management.
- Label internal, personal, concept, and client portfolio work truthfully.
- Never fabricate client work, testimonials, logos, metrics, or business outcomes.
- Do not add customer portals, CRM, careers, newsletter automation, AI chatbot/agents, multi-tenancy, microservices, or complex page builders unless explicitly approved.

## Non-negotiable rules
- Never expose secrets or commit them.
- Never bypass server-side authorization.
- Never perform destructive database or production operations without explicit approval.
- Never silently replace existing project files.
- Prefer maintainable, understandable engineering over cleverness or unnecessary complexity.
