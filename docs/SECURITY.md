# Security Requirements

Security is part of the MVP, not a post-launch enhancement.

## Authentication
- Use a maintained authentication solution and current official setup guidance.
- Protect admin sessions with secure, HTTP-only, same-site cookies and HTTPS in production.
- Server environment validation rejects non-HTTPS `APP_URL` values in production
  except loopback hosts used for local/CI production builds.
- Do not implement custom password hashing or cryptography.
- Create the first Super Admin through a controlled setup process; never expose public registration.
- The MVP uses Auth.js (NextAuth v5) with a credentials provider, Argon2id
  password hashes, encrypted JWT session cookies, an 8-hour session lifetime,
  and server-side sign-in rate limiting. Authorization data is re-read from
  PostgreSQL on every protected request; it is never trusted from the token or
  browser.
- The first Super Admin is created only with `pnpm admin:create`, which refuses
  to run after a Super Admin exists, when the email is already registered, or
  when roles/permissions are not seeded.

## Authorization
- Enforce permissions on the server for every protected read and mutation.
- Deny by default; never trust role names or user IDs from the browser.
- Test direct URL and API access by unauthorized users.
- Separate publish permission from ordinary content editing where practical.

## Input and output
- Validate all inputs with Zod or equivalent.
- Use Prisma safely; do not construct raw SQL from untrusted strings.
- Render user-generated content safely.
- Do not execute arbitrary HTML, scripts, iframes, or unknown CMS blocks.
- Validate project demo/repository URLs and prevent unsafe protocols.

## Portfolio privacy and intellectual property
- Obtain permission before publishing client names, logos, screenshots, or confidential details.
- Never publish customer personal data, credentials, private repositories, or sensitive infrastructure.
- Label personal, internal, and concept work accurately.
- Only publish measurable outcomes when supported by evidence.

## Abuse and media
- Rate-limit sign-in and public inquiry endpoints.
- Add spam protection and request body limits.
- The MVP inquiry endpoint applies a fixed-window in-memory rate limit, a
  request-body size limit, and an invisible honeypot field. A multi-instance
  deployment must replace the in-memory limiter with a shared store so limits
  apply across all server instances.
- Restrict upload MIME types, extensions, and sizes; validate files server-side.
- Store media in controlled object storage, not a public writable local directory.
- Serve media only through the visibility-checked `/media/[...key]` route:
  published portfolio assets are public, while unused, draft, archived,
  undisclosed, and future-dated assets require an authenticated admin with
  `media.read` permission and are never shared-cached.
- Use descriptive alt text and avoid exposing private media.
- Preview environments must use separate database and Blob storage credentials
  from Production; production migrations are applied only by the protected
  production migrations workflow or an explicit operator command, never during
  a Vercel build.

## Operations
- Keep secrets in environment variables/secret manager; never commit `.env`.
- Use least-privilege database credentials.
- Back up the database and test restoration.
- Keep dependencies updated and review security advisories.
- Audit sensitive admin actions.
- Configure security headers and an appropriate Content Security Policy.
- Run dependency and application security checks before release.

## Release blockers
Do not launch if admin routes are unprotected, mutations lack server-side authorization, secrets are
committed, critical vulnerabilities remain, or backups/restoration are untested.
