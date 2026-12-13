# Product Requirements — Final MVP

## 1. Product goal

Build a credible, professional website for a hybrid technology company working across Software
Engineering, AI Engineering & Automation, and Technology Infrastructure. The site must explain
the company's capabilities, demonstrate previous work through a strong portfolio, and generate
qualified client inquiries.

## 2. Primary users

- **Visitor / prospective client:** explores services, inspects portfolio evidence, and contacts the company.
- **Administrator:** manages users, services, portfolio content, and inquiries.
- **Editor:** creates and updates approved website and portfolio content within granted permissions.

## 3. Public pages and routes

| Page | Route | Required content |
|---|---|---|
| Home | `/` | Hero, service pillars, featured portfolio projects, process, CTA |
| About | `/about` | Company overview, mission, values |
| Services | `/services` | Published service list |
| Service detail | `/services/[slug]` | Service description, deliverables, CTA |
| Portfolio | `/portfolio` | Published projects, categories, filters |
| Project / case study | `/portfolio/[slug]` | Project overview, challenge, solution, features, stack, gallery, outcome |
| Contact | `/contact` | Company contact details and inquiry form |

## 4. Homepage content order

1. Header/navigation and primary contact CTA
2. Hero with clear value proposition
3. Trust indicators (only verifiable facts)
4. Three service pillars:
   - Software Engineering
   - AI Engineering & Automation
   - Cloud, DevOps & Application Security
5. **Featured Portfolio Projects** (3–6 projects, only published and featured)
6. How we work
7. Why work with us
8. Contact CTA
9. Footer

## 5. Portfolio requirements — core MVP

### Portfolio listing: `/portfolio`
- Display published projects in a responsive grid.
- Each card shows cover image, project title, short summary, category, and selected technology tags.
- Support category filtering.
- Optional search can be added if time permits.
- Featured projects may be highlighted but must not be confused with client endorsements.
- Show a clear empty state when no published projects match a filter.

### Project detail: `/portfolio/[slug]`
Each project can contain:
- Project name and slug
- Project type: `CLIENT`, `INTERNAL`, `PERSONAL`, or `CONCEPT`
- Category and short summary
- Client name/logo only when permission exists; otherwise omit or anonymize
- Project overview
- Problem / challenge
- Our solution and engineering approach
- Key features and responsibilities
- Technology stack
- Cover image and ordered screenshot/gallery images with alt text
- Outcome / results, only when supported by evidence
- Live demo URL (optional)
- Public Git repository URL (optional)
- Featured flag and publication status
- SEO title and description
- Related projects (optional)

### Credibility and truthfulness rules
- Never invent clients, testimonials, metrics, business outcomes, or project history.
- Label personal, internal, and concept work accurately.
- Obtain permission before showing a client's name, logo, screenshots, or confidential details.
- Do not publish credentials, private source code, customer data, or security-sensitive architecture.
- If no public live demo or repository exists, simply omit those links.

## 6. Functional requirements

- FR-01: Public pages are responsive and accessible on mobile, tablet, and desktop.
- FR-02: Services and portfolio content come from PostgreSQL.
- FR-03: Only published content is visible publicly.
- FR-04: Service and project slugs are unique and URL-safe.
- FR-05: Portfolio listing supports category filtering.
- FR-06: Project detail pages render the full case-study sections that have been supplied.
- FR-07: Visitors can submit an inquiry with name, email, subject, message, and optional service.
- FR-08: Validate all inputs on the server.
- FR-09: Apply rate limiting and spam protection to public inquiry submissions.
- FR-10: Admin routes and mutations require authentication.
- FR-11: Authorization is checked on the server for every protected operation.
- FR-12: Admins can create, edit, preview, publish/unpublish, feature/unfeature, and archive portfolio projects.
- FR-13: Admins can manage project categories and technology tags.
- FR-14: Admins can reorder gallery images and provide alt text.
- FR-15: Admins can manage services and inquiries.
- FR-16: Important admin actions are recorded in an audit log.
- FR-17: Pages support editable metadata and canonical URLs.
- FR-18: The app provides loading, empty, success, and error states.

## 7. Other content fields

### Service
Name, unique slug, short summary, full description, optional icon/image, status, sort order,
SEO title, SEO description.

### Inquiry
Name, email, optional company and service, subject, message, status
(`NEW`, `IN_PROGRESS`, `RESPONDED`, `CLOSED`, `SPAM`), timestamps.

## 8. Non-functional requirements

- TypeScript strict mode
- Semantic HTML, keyboard navigation, aim for WCAG 2.2 AA
- Optimized images and fonts
- Server-side validation and authorization
- Reviewed database migrations
- Automated tests for critical flows
- Secrets never committed to Git
- Database backups and error monitoring before production launch

## 9. MVP acceptance criteria

- Visitor can navigate public pages on mobile and desktop.
- Published services and portfolio projects appear publicly; drafts/archived content do not.
- Portfolio category filters work.
- Project detail pages display challenge, solution, features, technologies, and gallery where populated.
- Project type labels distinguish client work from personal/internal/concept projects.
- Valid inquiry is saved and visible in admin.
- Unauthorized users cannot access admin pages or mutations.
- Editor cannot perform Super Admin-only actions.
- Admin can manage services, portfolio projects, and inquiry statuses.
- Critical public and admin flows have automated tests.
- Production build, migrations, and smoke tests pass.
