# AI-Assisted Development Workflow

Use AI as an engineering assistant, not an unquestioned code generator.

## Before implementation
1. Read the relevant requirement, architecture, database, and security docs.
2. Describe one small task and its acceptance criteria.
3. Ask AI for a short plan and list of files/dependencies to change.
4. Keep work small enough to review.

## During implementation
- Ask for explanations of unfamiliar code and trade-offs.
- Prefer small, reviewable changes.
- Request tests for business logic and permissions.
- Reject unnecessary dependencies and unrelated architecture changes.
- Never paste production secrets, credentials, or private customer data.

## Before accepting code
- Read every changed file.
- Run formatter, lint, type-check, and tests.
- Inspect Prisma schema and generated migration SQL.
- Verify authorization on the server, not only in the UI.
- Test invalid inputs, draft visibility, and error paths.
- Check unsafe HTML, URL protocols, file upload validation, and secret exposure.
- Verify portfolio labels do not misrepresent concept or personal work as client work.

## Reusable task prompt

```text
You are helping implement the Hybrid Technology Company Website MVP.

Architecture:
- Next.js App Router, TypeScript, Tailwind
- PostgreSQL + Prisma
- Integrated Next.js backend
- Modular Monolith
- Custom CMS
- Portfolio and case studies are core MVP features

Read:
- docs/PRODUCT_REQUIREMENTS.md
- docs/ARCHITECTURE.md
- docs/DATABASE_DESIGN.md
- docs/SECURITY.md

Task:
[One small, specific task]

Acceptance criteria:
1. [Observable result]
2. [Validation and error behavior]
3. [Authorization requirement]
4. [Tests required]

Constraints:
- Follow existing project patterns.
- Do not add dependencies without explaining why.
- Do not implement unrelated features.
- Do not weaken security or TypeScript strictness.
- List changed files and explain key decisions.
- Include commands to verify the work.
```
