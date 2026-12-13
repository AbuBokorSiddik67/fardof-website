# Admin CMS Specification

## 1. Admin navigation

- Overview
- Services
- **Portfolio**
  - All projects
  - Add project
  - Categories
  - Technologies
- Inquiries
- Media library (if media upload is included in the first release)
- Users and roles (Super Admin only)
- Audit log (Super Admin only)

## 2. Portfolio editor

The project form should be grouped into manageable sections:

1. **Basic information:** title, slug, summary, project type, category
2. **Case study:** overview, challenge, solution, key features, outcome
3. **Technology:** select existing technology tags; allow authorized creation
4. **Media:** cover image, ordered gallery, captions, descriptive alt text
5. **Links:** live demo and public repository (optional)
6. **Visibility:** draft/published/archived, featured toggle, publication date
7. **SEO:** SEO title, description, canonical URL if needed

Support preview before publishing. Validate required fields on the server even if the UI validates
them first.

## 3. Project type labels

- `CLIENT`: work completed for a client; publish identifying information only with permission.
- `INTERNAL`: internal company work.
- `PERSONAL`: personal portfolio project.
- `CONCEPT`: demonstration or concept project, not represented as a commissioned client project.

Show a clear label on public project pages when it helps avoid misleading visitors.

## 4. Content lifecycle

```text
DRAFT -> PUBLISHED -> ARCHIVED
   ^          |
   +----------+
```

- New projects start as DRAFT.
- Only users with `portfolio.publish` can publish/unpublish.
- Public queries return PUBLISHED only.
- Editing published content must not silently change its publication state.
- Archive rather than hard-delete content that has been published.
- Every publish/unpublish/archive action creates an audit event.

## 5. Roles

### Super Admin
Full access including users, roles, permissions, settings, and audit log.

### Editor
Can manage services and portfolio content within assigned permissions. Publishing may be granted
separately. Cannot manage users, roles, permissions, or security settings.

Start with these two roles; add more only when actual workflows require them.

## 6. Inquiry workflow

`NEW -> IN_PROGRESS -> RESPONDED -> CLOSED`, with a `SPAM` option.
Record actor and timestamp for status changes. Avoid collecting unnecessary personal information.
