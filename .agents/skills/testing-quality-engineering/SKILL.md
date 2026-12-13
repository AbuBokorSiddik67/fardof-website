---
name: testing-quality-engineering
description: Plan and implement reliable tests and quality checks for this project. Use when adding features, fixing bugs, reviewing code, validating APIs, checking authorization, or preparing releases.
---

# Testing & Quality Engineering

## Workflow
1. Inspect `package.json`, installed test tools, scripts, and existing test conventions.
2. Read the requirement and identify expected behavior, failure modes, and security boundaries.
3. Choose the lowest appropriate test level: unit, integration, or end-to-end.
4. Write tests that verify observable behavior rather than implementation details.
5. Run focused tests first, then relevant broader checks.
6. Report exact commands, outcomes, skipped checks, and failures.

## Test priorities for this project
- Public services and portfolio listing/detail behavior.
- Portfolio draft/published/archived visibility rules.
- Contact inquiry validation and successful submission.
- Admin authentication and role-based authorization.
- CRUD operations and validation for CMS resources.
- Database constraints, relations, and transactional workflows.
- Error, empty, loading, and edge-case states.
- Responsive and accessible interactions for critical pages.

## Standards
- Test both allowed and denied authorization paths.
- Include invalid, missing, boundary, and unexpected input.
- Avoid tests that depend on production data or external services without controlled mocks.
- Keep tests deterministic and isolated.
- Do not weaken or delete a test merely to make a build pass.
- Use fixtures/factories that reflect realistic but fictional data.
- Never include real credentials, tokens, or private customer information in fixtures.
- Add regression coverage for fixed bugs.
- Avoid introducing a new testing framework before checking existing project tooling and getting approval when it adds a dependency.

## Quality gates
Run available checks such as:
- Formatting/lint
- Type checking
- Unit/integration tests
- End-to-end tests where configured
- Production build

Do not state a check passed unless the command was actually run and its result inspected.

## Before completion
Summarize coverage added, commands run, pass/fail status, and untested areas.
