---
name: frontend-engineering
description: Build and improve accessible, responsive, maintainable frontend interfaces for this project using Next.js App Router, React, TypeScript, and Tailwind CSS. Use when creating or modifying pages, layouts, components, forms, navigation, visual states, or frontend performance.
---

# Frontend Engineering

## Project context
- Use the project's existing Next.js App Router and TypeScript setup.
- Follow the established minimal-light brand direction and existing design assets.
- Public MVP areas include Home, About, Services, Portfolio/Case Studies, and Contact.
- Admin interfaces belong to the custom CMS and inquiry-management scope.
- Inspect existing components, styles, dependencies, and documentation before changing them.

## Workflow
1. Inspect the relevant route, layout, components, styles, and product requirements.
2. Identify whether the component should be a Server Component or needs client-side interactivity.
3. Reuse existing design tokens and components; do not introduce a second design system.
4. Implement the smallest coherent change.
5. Check loading, empty, success, validation, and error states where applicable.
6. Verify keyboard navigation, semantic HTML, responsive behavior, and accessible names.
7. Run the available lint, type-check, tests, and build commands; report exactly what ran.

## Engineering standards
- Prefer Server Components by default. Add `"use client"` only for browser APIs, state, effects, or event-driven interactions.
- Keep client components small; move data access and business rules to server-side modules.
- Use strict TypeScript. Avoid `any`; use `unknown` and narrow safely when needed.
- Use semantic elements and accessible labels, focus states, and error descriptions.
- Build responsive layouts mobile-first. Avoid fixed widths that break smaller screens.
- Use optimized image handling and meaningful alt text. Do not invent project screenshots, client logos, testimonials, metrics, or outcomes.
- Forms must show validation feedback and preserve user input when appropriate.
- Do not expose secrets, privileged data, or server-only modules to client bundles.
- Avoid unnecessary dependencies, abstractions, animations, and premature optimization.

## Before completion
- Confirm the UI matches the requested behavior and existing brand.
- Check common viewport sizes and keyboard interaction.
- Check console/build output when available.
- Summarize changed files, behavior, tests, and known limitations.
