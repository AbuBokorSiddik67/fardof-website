---
name: backend-engineering
description: Design and implement secure server-side functionality for this Next.js full-stack project, including Route Handlers, Server Actions, validation, authentication, authorization, and business logic. Use for API, form submission, inquiry management, CMS operations, or server-side data workflows.
---

# Backend Engineering

## Project context
- The MVP uses Next.js App Router as a full-stack application.
- Server-side functionality should use Route Handlers and Server Actions where appropriate.
- Use TypeScript, PostgreSQL, Prisma, and Zod according to the project documentation and installed versions.
- Keep a Modular Monolith; do not introduce a separate Express/Nest service unless explicitly approved.

## Workflow
1. Read the relevant API contract, architecture, database, and security documentation.
2. Trace the complete request path: input, validation, authentication, authorization, business logic, persistence, response.
3. Decide whether a Route Handler or Server Action best fits the use case.
4. Validate all untrusted input at the server boundary.
5. Enforce authorization on the server for every protected operation.
6. Handle expected failures consistently without leaking internal details.
7. Add tests for success, invalid input, unauthenticated access, unauthorized access, and relevant edge cases.
8. Run the project's checks and report results.

## Standards
- Keep route/action adapters thin; put reusable business rules in domain or service modules.
- Never trust client-side validation or client-supplied role/ownership fields.
- Use explicit request and response types.
- Use Zod schemas for external input; validate query parameters, route parameters, and form data.
- Use appropriate HTTP status codes and consistent error shapes for APIs.
- Avoid returning database records wholesale; select and serialize only fields required by the caller.
- Prevent mass assignment by explicitly mapping allowed fields.
- Use transactions for multi-step writes that must succeed or fail together.
- Add pagination and bounded query limits to list endpoints.
- Do not log passwords, tokens, session identifiers, secrets, or sensitive inquiry contents unnecessarily.
- Do not add background queues, microservices, or complex infrastructure to the MVP without a demonstrated requirement.

## Security checklist
- Authentication checked where required.
- Authorization checked for the specific resource and action.
- Input validated and normalized.
- Output minimized and safely rendered.
- Rate limiting or abuse controls considered for public inquiry endpoints.
- Secrets accessed only on the server.
- Errors do not reveal stack traces or internal configuration.

## Before completion
Report changed files, API/action behavior, authorization rules, tests run, and unresolved risks.
