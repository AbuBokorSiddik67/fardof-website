---
name: database-engineering
description: Design, query, and maintain this project's PostgreSQL database through Prisma ORM. Use for schema changes, relations, indexes, migrations, transactions, data access, and query performance.
---

# Database Engineering

## Project context
- PostgreSQL is the database and Prisma ORM is the data-access layer.
- The project documentation describes the intended domain model; it is a specification, not automatically a validated Prisma schema.
- Core domains include services, portfolio/case studies, inquiries, admin users/roles, and related categories/media as documented.

## Workflow
1. Read `docs/DATABASE_DESIGN.md`, architecture, and relevant API requirements.
2. Inspect the actual `schema.prisma`, Prisma version, migrations, and existing data-access patterns.
3. Compare the requested change with the documented domain model.
4. Propose schema and migration changes before applying destructive operations.
5. Implement relations, constraints, indexes, and access patterns.
6. Generate Prisma Client using the project's installed version.
7. Run migration validation and relevant tests.
8. Explain migration impact and any manual deployment steps.

## Standards
- Model real domain constraints with appropriate required/optional fields, unique constraints, foreign keys, and indexes.
- Use explicit relation names when Prisma relations would otherwise be ambiguous.
- Add indexes based on actual filtering, sorting, joining, and uniqueness needs; avoid speculative indexing.
- Use transactions for logically atomic multi-record operations.
- Select only required fields instead of fetching entire records by default.
- Paginate public and admin list queries with bounded page sizes.
- Store timestamps consistently and define clear deletion/archive behavior.
- Prefer archive/status fields when historical records must remain available; do not hard-delete business records without approval.
- Do not place secrets or unnecessary personal data in the database.
- Never run destructive migration commands against production or unknown environments.
- Do not edit generated Prisma Client files manually.

## Migration safety
- Review the SQL or migration diff before applying it.
- Identify table rewrites, data loss, locking, nullability changes, and backfill needs.
- For breaking changes, use an expand-and-contract approach where practical.
- Confirm the target database environment before any migration or seed command.
- Never use `db push` as a substitute for reviewed production migrations.

## Before completion
Report schema changes, migration name, constraints/indexes added, commands executed, and any data or deployment risks.
