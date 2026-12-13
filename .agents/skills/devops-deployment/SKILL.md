---
name: devops-deployment
description: Manage development environment, Git workflow, build, deployment, and operational readiness for this project. Use for environment configuration, CI/CD, Docker, hosting, monitoring, release preparation, and deployment troubleshooting.
---

# DevOps & Deployment

## Project context
- The application is a Next.js TypeScript full-stack project backed by PostgreSQL and Prisma.
- Follow `docs/ENVIRONMENT.md`, `docs/DEVELOPMENT_PLAN.md`, and deployment-specific project instructions.
- Do not assume a particular hosting provider, container setup, or CI platform unless configured in the repository.

## Workflow
1. Inspect repository status, package scripts, lockfile, environment docs, and deployment configuration.
2. Identify the target environment: local, preview, staging, or production.
3. Verify required runtime versions and environment variables without printing secret values.
4. Review build, database migration, and deployment steps.
5. Make one controlled change at a time.
6. Run the relevant build and health checks.
7. Document rollback and post-deployment verification for risky changes.

## Standards
- Preserve the package manager and lockfile already used by the project.
- Pin or constrain runtime/tool versions where the project requires it.
- Keep `.env` files and credentials out of Git; maintain safe `.env.example` placeholders.
- Never echo secret values in logs, prompts, screenshots, or reports.
- Separate development, preview, and production configuration.
- Apply database migrations through reviewed, repeatable deployment steps.
- Do not run destructive database commands without explicit confirmation and environment verification.
- Use least-privilege credentials and secure transport.
- Add Docker or CI/CD only when useful for the current project and approved.
- Prefer observable deployments with logs, health checks, and clear rollback options.
- Do not change DNS, billing, production secrets, or live infrastructure without explicit approval.

## Git safety
- Inspect `git status` before changes.
- Do not overwrite user changes or force-push.
- Keep commits focused and descriptive when asked to commit.
- Never commit secrets, generated build artifacts, or local databases.

## Before completion
Report environment assumptions, files changed, commands run, deployment impact, verification results, and rollback considerations.
