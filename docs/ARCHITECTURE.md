# Architecture

## 1. Decision

Use a **Modular Monolith** in one Next.js App Router application. Use Next.js for presentation and
integrated backend endpoints/actions. Do not create a separate Express/Nest service or microservices
for this MVP.

## 2. Layers

- Presentation: pages, layouts, reusable UI components
- Application: use cases/actions coordinating business operations
- Domain: business rules, status transitions, permission rules
- Infrastructure: Prisma repositories, object storage, email, external integrations

Route Handlers and Server Actions are transport layers. They validate input and call application
functions; avoid duplicating business rules inside UI components.

## 3. Folder structure

```text
src/
  app/
    (public)/
      page.tsx
      about/page.tsx
      services/page.tsx
      services/[slug]/page.tsx
      portfolio/page.tsx
      portfolio/[slug]/page.tsx
      contact/page.tsx
    (admin)/
      admin/
        layout.tsx
        page.tsx
        sign-in/page.tsx
        services/page.tsx
        portfolio/page.tsx
        portfolio/new/page.tsx
        portfolio/[id]/edit/page.tsx
        inquiries/page.tsx
    api/
      v1/
        inquiries/route.ts
        portfolio/route.ts
        portfolio/[slug]/route.ts
  components/
    ui/
    layout/
    public/
    portfolio/
    admin/
    forms/
  modules/
    auth/
    users/
    services/
    portfolio/
      domain/
      application/
      infrastructure/
      validation/
      components/
    inquiries/
    media/
    audit/
  lib/
    db.ts
    env.ts
    validation/
    security/
  config/
  styles/
  types/
  instrumentation.ts
  instrumentation-node.ts
  proxy.ts
prisma/
  schema.prisma
  migrations/
e2e/
scripts/
```

## 4. Module boundaries

Each module owns its validation, domain rules, use cases, and data access. Portfolio owns project,
category, technology, gallery, publication, and featured-project logic. Do not import Prisma queries
directly into React components. Keep database code server-only.

## 5. Request flow

```text
Browser
 -> Next.js page / Route Handler / Server Action
 -> Authentication (protected operation)
 -> Authorization (protected operation)
 -> Zod validation
 -> Application use case
 -> Prisma / PostgreSQL and object storage
 -> Safe response / route revalidation
```

## 6. Portfolio rendering rules

- Public portfolio queries filter `status = PUBLISHED`.
- Draft preview requires an authenticated user with explicit preview permission.
- Never trust a project status or author/user ID from the browser.
- Gallery order is controlled by a persisted `sortOrder`.
- Only safe, validated HTTP(S) demo/repository URLs may be rendered as links.
- Images use controlled storage URLs and descriptive alt text.
- Client name/logo visibility must be explicitly approved and configured.

## 7. General constraints

- No microservices in MVP.
- No arbitrary HTML/JavaScript execution in CMS content.
- No database access from client components.
- No authorization based only on hiding UI controls.
- Use route revalidation after successful publishing or content updates.
