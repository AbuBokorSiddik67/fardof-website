---
name: cybersecurity-engineering
description: Review and improve application security for this project using secure development practices and OWASP guidance. Use for authentication, authorization, input/output handling, file uploads, dependencies, secrets, deployment configuration, and security reviews.
---

# Cybersecurity Engineering

## Scope
Apply defensive security engineering to this company website and its admin CMS. Follow `docs/SECURITY.md` as the project-specific baseline and verify its guidance against the actual implementation.

## Threat-aware workflow
1. Identify assets, trust boundaries, actors, and entry points.
2. Consider abuse cases for public pages, inquiry forms, admin routes, authentication, uploads, and database operations.
3. Inspect existing controls before proposing new ones.
4. Prioritize findings by exploitability and impact.
5. Make minimal, testable fixes.
6. Add regression tests for confirmed vulnerabilities.
7. Report remaining risks and operational mitigations.

## Required controls
- Enforce authentication and role/resource authorization on the server.
- Deny by default for protected admin operations.
- Validate and constrain all untrusted input on the server.
- Use parameterized ORM queries; never build SQL from untrusted strings.
- Prevent stored/reflected XSS through safe rendering and context-appropriate output handling.
- Evaluate CSRF protections for cookie-authenticated state-changing requests.
- Protect sessions and credentials; use secure cookie settings appropriate to deployment.
- Store secrets in environment configuration, never source control or client bundles.
- Restrict upload size, type, storage location, and access; do not trust file extensions alone.
- Add abuse protection for public inquiry endpoints, including rate limiting where appropriate.
- Keep dependencies updated and review package provenance and lifecycle scripts before adding packages.
- Return generic production errors; avoid exposing stack traces or secrets.
- Apply least privilege to database and deployment credentials.

## Review checklist
- OWASP Top 10 risks considered.
- Authentication and authorization tested separately.
- IDOR/resource ownership risks checked.
- Input validation and output handling reviewed.
- Secret exposure and unsafe logging checked.
- Dependency and configuration risks considered.
- Security headers and HTTPS deployment configuration reviewed where relevant.

## Boundaries
- Perform only authorized defensive testing on this project.
- Do not run destructive tests, attack third-party systems, or expose real user data.
- Do not claim an application is secure solely because a checklist passed.

## Before completion
Provide findings with severity, evidence, affected files, remediation, tests, and residual risk.
