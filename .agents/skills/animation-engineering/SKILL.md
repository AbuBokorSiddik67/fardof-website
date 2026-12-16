---
name: animation-engineering
description: Design, implement, and review purposeful motion for this project's Next.js App Router, React, TypeScript, and Tailwind CSS frontend. Use for transitions, scroll effects, entrance animations, hover/focus states, loading skeletons, page transitions, and motion performance or accessibility reviews.
---

# Animation Engineering

## Project context
- The brand direction is minimal and professional with a light visual theme; motion must support that direction rather than compete with content.
- The approved stack is Next.js App Router, React, strict TypeScript, and Tailwind CSS. Confirm installed versions, theme tokens, and existing motion utilities before writing code.
- Public MVP areas are Home, About, Services, Portfolio/Case Studies, and Contact. Portfolio is a core trust-building feature, not optional decoration.
- The admin CMS shares the same visual language; there, motion should prioritize clarity and speed over flourish.
- Inspect existing components, global CSS, Tailwind theme configuration, and dependencies before introducing a new animation pattern.

## Workflow
1. Clarify the user goal the motion serves: feedback, visual hierarchy, continuity, or a state change.
2. Inspect existing transitions, keyframes, theme tokens, and any animation dependencies.
3. Choose the lowest-cost technique that satisfies the goal: CSS/Tailwind first, Motion only when clearly justified.
4. Define duration, easing, and trigger behavior consistent with existing tokens and the brand.
5. Implement reduced-motion behavior from the start, not as an afterthought.
6. Verify performance, accessibility, responsive behavior, and absence of layout shift.
7. Run the available lint, type-check, tests, and build commands; report exactly what ran.

## Animation principles and visual hierarchy
- Motion must have a purpose: orient the user, confirm an action, guide attention, or show continuity.
- Use one focal animation per view. Let the hero or primary action lead and keep secondary motion quiet.
- Animate what the user should notice first; avoid looping or decorative motion that competes with the value proposition.
- Use a small, consistent duration and easing scale. Typical ranges: about 150ms for micro-feedback, 200–300ms for UI transitions, and 300–500ms for entrances; reserve longer timing for large scene changes.
- Enter with ease-out, exit with ease-in, and move with ease-in-out. Reuse a limited set of curves.
- Prefer subtlety. If the motion is more noticeable than the content it supports, it is too much.

## CSS transitions and keyframe animations
- Prefer CSS transitions for state changes (hover, focus, open/closed) and `@keyframes` for entrances or controlled loops.
- Use Tailwind utilities (`transition-*`, `duration-*`, `ease-*`, `animate-*`) and extend theme/global CSS for custom keyframes instead of scattering one-off inline animation definitions.
- Animate compositor-friendly properties for continuous motion: `transform` and `opacity`.
- Do not animate layout properties such as `width`, `height`, `top`, `left`, `margin`, or `padding` for UI motion; use transforms or a layout strategy instead.
- Use caution with `filter`, `box-shadow`, `blur`, and `background-position`; they can trigger paint and are costly on low-end devices.
- Use `will-change` sparingly and only on elements that actually animate; remove it when not animating.
- Define reusable motion tokens (duration and easing custom properties) instead of magic numbers spread across components.

## Scroll-triggered animations
- Use `IntersectionObserver` rather than scroll event listeners to trigger reveal-on-scroll, and unobserve once triggered.
- Reveal content once. Avoid re-triggering on every scroll direction unless that behavior is intentional and useful.
- Never hijack, pin, or override native scrolling; preserve browser and OS scroll behavior.
- Ensure content is visible and readable even if the observer never fires. Never leave content permanently at `opacity: 0`.
- Keep scroll effects subtle and short. Large parallax or long stagger sequences hurt usability and performance.
- Clean up observers in effects and avoid creating unnecessary observers per item.

## Page transitions and component entrance animations
- Prefer fast perceived navigation and continuity over elaborate page choreography.
- Use App Router `loading.tsx`, `Suspense`, and route segments for loading and transition states where appropriate; verify the currently installed Next.js documentation before relying on any transition API.
- Entrance animations should be brief and non-blocking; content must be usable before or without the animation.
- Stagger lists sparingly with small offsets and a capped item count; avoid cascades that delay access to content.
- Account for interrupted navigation; never leave content hidden if a transition is cancelled.
- Avoid route-change animation that breaks back/forward navigation or scroll restoration.

## Hover, focus, and interaction animations
- Hover effects are enhancements only; functionality must not depend on hover to be discoverable or usable.
- Guard hover styles behind hover-capable media queries (for example Tailwind hover behavior or `@media (hover: hover)`) so touch devices do not get stuck states.
- Keep hover motion small: slight translate, opacity, shadow, or color change. Avoid large scale or movement that shifts layout.
- Focus styles must remain clearly visible and must not be animated away or delayed. Never remove focus outlines for aesthetics.
- Provide immediate pressed/active feedback; use transitions to soften state changes, not to delay them.
- Make disabled, loading, and error states distinguishable without relying on motion alone.

## Hero section and navigation animations
- Hero: at most one restrained entrance (for example a text/CTA fade-up). Do not autoplay looping background motion behind critical copy.
- Never delay the value proposition or primary call to action behind animation; both must be readable immediately.
- Navigation: keep transitions fast and predictable for menus, active indicators, and sticky-header changes.
- Mobile menu animations must not trap focus incorrectly, block scrolling improperly, or prevent keyboard dismissal.
- Avoid animated underlines or indicators that obscure focus or reduce contrast, and keep touch targets intact.
- Confirm sticky or header motion does not cause layout shift or overlap content on small screens.

## Portfolio cards and project gallery animations
- Portfolio cards: a subtle hover lift, shadow, or image scale (for example 1.02–1.05) is acceptable when consistent and short.
- Do not hide project title, category, or key metadata behind hover-only reveals; mobile and keyboard users must see them.
- Category filtering transitions should be quick; avoid expensive layout animation or long reorder choreography.
- Project gallery: prefer a simple fade or slide between images, sized correctly to avoid layout shift.
- If a lightbox exists, animate open/close briefly, trap focus, support Escape, and keep images keyboard-accessible.
- Do not auto-rotate galleries or carousels without a visible pause/stop control, and never auto-advance critical content.
- Never animate or crop screenshots in a way that misrepresents project work; preserve accurate content.

## Loading and skeleton animations
- Prefer skeletons that match final layout dimensions to prevent cumulative layout shift.
- Use a gentle opacity pulse or transform-based shimmer; avoid heavy blur or gradient repaint loops over large areas.
- Mark skeletons `aria-hidden` and expose status text (for example `role="status"` and `aria-busy`) for assistive technology.
- Disable or simplify skeleton motion under reduced-motion; a static placeholder is acceptable.
- Avoid indefinite decorative spinners when determinate progress or a quick transition is possible.
- Stop animations when content has loaded; do not leave background loops running.

## Responsive animation behavior
- Design mobile-first with shorter, simpler motion on small screens and touch devices.
- Gate hover-only effects behind hover-capable media queries.
- Avoid effects that depend on viewport height or width without checking small screens (`dvh`, wrapping, overflow).
- Reduce or remove parallax, large transforms, and multi-element stagger on constrained or low-power devices.
- Ensure animated elements do not cause horizontal scroll, clipped content, or overlap at any breakpoint.
- Test common mobile, tablet, and desktop widths, including zoomed text.

## Accessibility and prefers-reduced-motion
- Honor `prefers-reduced-motion` for all non-essential motion using Tailwind `motion-safe:` / `motion-reduce:` variants or equivalent media queries.
- Reduce rather than remove: keep instant state changes and essential feedback, and drop decorative movement, parallax, and large transitions.
- Follow WCAG 2.2 AA expectations, including Animation from Interactions (2.3.3), Pause/Stop/Hide (2.2.2), and no flashing content.
- Never convey information through motion alone; pair it with text, color, or an explicit state.
- Keep focus visible and keyboard-operable during and after animation.
- Avoid automatic motion that cannot be paused and motion that can trigger vestibular discomfort.
- Content must remain fully readable and interactive with animations disabled and, where feasible, with JavaScript unavailable.

## Performance optimization and GPU-friendly properties
- Animate `transform` and `opacity`; avoid layout and paint-heavy properties for continuous motion.
- Keep animated areas small; full-screen or large-area effects are expensive.
- Avoid continuously animating `box-shadow`, `filter`, and gradients; prefer opacity or transform substitutes.
- Use `contain` and `content-visibility` where appropriate for offscreen sections, and verify their impact.
- Do not overuse `will-change` or `translateZ(0)`; they can increase memory use and layer count.
- Batch DOM reads and writes, avoid layout thrashing, and avoid per-frame React state updates.
- Measure with the DevTools Performance and Rendering panels; check frame rate, paint, and layer behavior under throttled CPU.
- Watch for animation-induced layout shift (CLS) and long tasks.

## React and Next.js App Router practices
- Default to CSS-driven animation; it avoids client JavaScript and works with Server Components.
- Add `"use client"` only for animation that needs state, effects, observers, gestures, or a client library.
- Keep animated client islands small; do not convert whole pages into Client Components for a single effect.
- Clean up observers, timers, and listeners in `useEffect`, and guard against updates after unmount.
- Avoid hydration mismatches: do not choose the initial animation state from client-only values during server rendering.
- Prefer refs and `requestAnimationFrame` over state for per-frame work, and use `startTransition` for non-urgent updates where relevant.
- If Motion is adopted later, import from `motion/react`, keep usage localized and tree-shaken, respect its reduced-motion support, and verify the installed version's API.
- Do not import client-only animation code into Server Components or pass non-serializable props across the boundary.

## Animation testing and debugging
- Verify that content is visible and usable with animations disabled and with `prefers-reduced-motion: reduce` (for example Playwright `emulateMedia({ reducedMotion: 'reduce' })`).
- Test keyboard focus order and visible focus during and after transitions.
- Make screenshot and end-to-end tests stable by disabling or awaiting animations; avoid asserting on mid-animation frames.
- Use the DevTools Animations panel, Rendering paint/layer tools, and Performance traces to debug jank.
- Check for layout shift, horizontal overflow, stuck hover states, and observers that never disconnect.
- Confirm no infinite animation continues after navigation or when its element is hidden.
- Run the project's lint, type-check, unit/integration/end-to-end tests, and production build where available.

## Avoiding excessive animation and unnecessary dependencies
- Follow a motion budget: a few purposeful transitions per page, not per-element decoration.
- Remove animations that do not improve comprehension, feedback, or perceived performance.
- Do not add autoplay, looping, or scroll-driven spectacle to a professional B2B site without clear justification.
- Prefer native CSS and Tailwind for simple transitions, keyframes, and states.
- Consider Motion (`motion/react`) only when complex orchestration, gestures, layout animation, or interruptible sequences genuinely require it, and explain the trade-off first.
- Do not add GSAP or multiple animation libraries without explicit approval, and do not run two animation systems side by side.
- Do not install dependencies as part of an animation review; propose them with justification and wait for approval.
- Never compromise accessibility, performance, or usability for a visual effect.

## Before completion
- Confirm the motion serves a stated purpose and fits the minimal-light brand.
- Verify reduced-motion, keyboard, responsive, and no-animation behavior where applicable.
- Check for layout shift, jank, overflow, and leftover observers or loops.
- Report changed files, motion decisions, dependencies (if any), checks run, and known limitations.
