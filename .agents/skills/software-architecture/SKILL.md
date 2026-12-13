---
name: software-architecture
description: Make and review architecture decisions for this project's maintainable Next.js Modular Monolith. Use when organizing modules, defining boundaries, placing business logic, introducing patterns, or evaluating structural changes.
---

# Software Architecture

## Project context
- The chosen architecture is a Modular Monolith with Next.js App Router full-stack.
- Keep frontend, server entry points, domain logic, and persistence responsibilities clearly separated.
- The MVP is intentionally focused: public company website, portfolio/case studies, contact inquiries, admin CMS, and inquiry management.
- Do not introduce microservices, multi-tenancy, customer portals, complex page builders, or a separate backend unless requirements justify and the user approves.

## Decision workflow
1. Identify the user/business requirement and quality attributes involved.
2. Read `docs/ARCHITECTURE.md`, `docs/PRODUCT_REQUIREMENTS.md`, and relevant contracts.
3. Inspect the current code structure and conventions.
4. Describe at least one simple viable design and its trade-offs for material decisions.
5. Preserve existing boundaries unless there is a clear reason to change them.
6. Implement incrementally and add tests at module boundaries.
7. Update documentation when architecture or contracts change.

## Principles
- Apply SOLID pragmatically; do not create abstractions solely to demonstrate a principle.
- Keep high cohesion within modules and low coupling between modules.
- Separate transport concerns (Route Handlers/Server Actions), application workflows, domain rules, and persistence.
- Avoid circular dependencies and hidden cross-module writes.
- Prefer explicit dependencies and clear function contracts.
- Keep modules independently understandable and testable.
- Use patterns only when they reduce complexity or clarify a recurring problem.
- Keep configuration and environment-specific behavior outside domain logic.
- Avoid duplicated sources of truth for types, validation, and business rules.

## Review questions
- Does this design satisfy the actual MVP requirement?
- Is the module boundary clear?
- Can business logic be tested without rendering a page?
- Are security and data ownership enforced server-side?
- Is the design understandable to another engineer?
- Is the complexity justified by current needs?

## Before completion
Summarize the decision, alternatives considered, trade-offs, affected modules, and documentation/tests updated.
