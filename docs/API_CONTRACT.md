# API Contract — MVP

## 1. Conventions

Base path: `/api/v1`. Use JSON, Zod validation, consistent errors, pagination, server-side
authorization, and safe error messages. Never expose stack traces, secrets, password hashes, or
internal database errors.

### Success
```json
{ "success": true, "data": {}, "meta": {} }
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check the submitted information.",
    "details": []
  }
}
```

## 2. Public endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/services` | List published services |
| GET | `/services/:slug` | Get published service |
| GET | `/portfolio` | List published projects; supports category/page/limit |
| GET | `/portfolio/:slug` | Get published project and case-study content |
| POST | `/inquiries` | Submit contact inquiry |

Portfolio list query parameters:
- `category`: optional category slug
- `page`: default 1
- `limit`: bounded, e.g. maximum 24
- `featured`: optional boolean if needed for homepage query

Public response must not include drafts, archived projects, private notes, unpublished client details,
or internal admin metadata.

## 3. Admin endpoints

| Method | Path | Permission |
|---|---|---|
| GET/POST | `/admin/services` | `service.read` / `service.create` |
| GET/PATCH/DELETE | `/admin/services/:id` | `service.read/update/archive` |
| GET/POST | `/admin/portfolio` | `portfolio.read` / `portfolio.create` |
| GET/PATCH/DELETE | `/admin/portfolio/:id` | `portfolio.read/update/archive` |
| POST | `/admin/portfolio/:id/publish` | `portfolio.publish` |
| POST | `/admin/portfolio/:id/unpublish` | `portfolio.publish` |
| GET/POST | `/admin/portfolio/categories` | `portfolio.category.read/create` |
| GET/POST | `/admin/portfolio/technologies` | `portfolio.technology.read/create` |
| GET | `/admin/inquiries` | `inquiry.read` |
| GET/PATCH | `/admin/inquiries/:id` | `inquiry.read/update` |

These are contract-level operations. They may be implemented through Route Handlers or server-only
actions, but use one consistent pattern and enforce permissions on the server.

## 4. Portfolio create/update payload

Example create payload (adapt field names to final schema):

```json
{
  "title": "Academic Management Platform",
  "slug": "academic-management-platform",
  "projectType": "PERSONAL",
  "summary": "A platform for managing academic department workflows.",
  "overview": "Project overview...",
  "challenge": "The operational problem...",
  "solution": "The engineering approach...",
  "features": ["Role-based access", "Automated notifications"],
  "outcome": "Describe only outcomes that can be demonstrated.",
  "categoryIds": ["category-id"],
  "technologyIds": ["technology-id"],
  "liveDemoUrl": "https://demo.example.com",
  "repositoryUrl": "https://github.com/example/repository",
  "isFeatured": true
}
```

Rules:
- `title`, `slug`, `projectType`, and `summary` are required.
- `projectType` must be one of CLIENT, INTERNAL, PERSONAL, CONCEPT.
- Validate category and technology IDs exist.
- Validate external URLs and allow only approved protocols.
- Publishing requires a complete minimum set of fields and required cover/alt text.
- Client names/logos and outcomes must be reviewed before publication.

## 5. Inquiry request

```json
{
  "name": "Example Person",
  "email": "person@example.com",
  "company": "Example Ltd",
  "serviceId": "optional-service-id",
  "subject": "Website development",
  "message": "We need a company website."
}
```

Validate server-side, apply rate limiting/spam protection, and return `201 Created` on success.

## 6. Status codes

- `200` success
- `201` created
- `400` malformed request
- `401` unauthenticated
- `403` forbidden
- `404` not found
- `409` conflict (e.g. duplicate slug)
- `422` validation failure, if used consistently
- `429` rate limited
- `500` generic unexpected error

Never interpolate raw user-provided sort strings into SQL. Use allow-listed sort fields.
