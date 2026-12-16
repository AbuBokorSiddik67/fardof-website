# Animation Implementation Plan

## Company Website MVP — Public Routes

**Status:** Implemented and verified (P0–P2), including the follow-up `/contact` 200% text-only zoom overflow fix  
**Scope:** The original read-only audit and implementation plan below was approved and implemented without adding dependencies or new public sections. The text-only zoom fix adds wrapping utilities to the contact email and footer CTA plus a regression test.

### Audit baseline

- **Stack:** Next.js 16.5.1, React 19.3.1, Tailwind CSS 4.3.3. No animation library is installed.
- **Current motion surfaces:** `globals.css` hero/loader keyframes, `HomeHero`, `HeroVisual`, `BrandLoading`, card/button transitions, inline `animate-pulse` skeletons, `LoadingSpinner`.
- **Routes reviewed:** `/`, `/about`, `/services`, `/services/[slug]`, `/portfolio`, `/portfolio/[slug]`, `/contact`, plus shared header/footer and loading/error/not-found states.

### Key audit findings

1. **Hero motion exceeds the minimal brand and motion budget**
   - Word-by-word headline animation delays critical copy; CTA completion is roughly ~1.2s after load.
   - Multiple infinite animations run simultaneously: floating cards, glow pulse, node pulses, dashed paths, pipeline progress bars.
   - Pointer-driven 3D parallax uses `requestAnimationFrame`, repeated `getBoundingClientRect()`, persistent `will-change`, plus backdrop blur, blur-3xl glows, and SVG `drop-shadow`.
   - This conflicts with the skill guidance: no looping background motion behind critical copy, no unnecessary parallax, no delayed value proposition.

2. **Reduced-motion coverage is partial**
   - Hero and `BrandLoading` have fallbacks.
   - Skeleton `animate-pulse` and `LoadingSpinner` rotation are not reduced-motion aware.
   - Hover lifts are inconsistently guarded; some use `motion-reduce`, others do not.
   - Tailwind v4 hover behavior should be verified against compiled output, especially custom hooks.

3. **Motion tokens are missing**
   - Durations and easing curves are scattered magic numbers.
   - `transition-all` is used in shared buttons and cards instead of explicit properties.

4. **Loading states are visually prominent and partially inaccessible**
   - `BrandLoading` appears on route transitions with letter-stagger blur, infinite dot/glow/progress loops.
   - Inline skeletons are `aria-hidden` without a parent `role="status"` or `aria-busy`.
   - Skeleton and BrandLoading loops are heavier than needed for a professional B2B site.

5. **Missing purposeful transitions**
   - Header active indicator appears without transition.
   - Mobile menu mounts/unmounts abruptly.
   - Portfolio filter navigation is server-driven with no pending feedback and skeleton swap.
   - Contact form error/success state changes are abrupt.
   - Services/portfolio cards use `transition-all` and card hover lacks image-level polish.

6. **Good constraints to preserve**
   - Focus outlines are global and visible.
   - Mobile menu already supports Escape and focus return.
   - No auto-rotating carousel/lightbox exists; do not add one as part of this plan.
   - Existing tests guard finite-animation accessibility and CLS budget (`< 0.1` on `/` and `/portfolio`).

---

## Shared Motion System

Proposed tokens in `src/app/globals.css`:

| Token | Value | Use |
|---|---|---|
| `--motion-fast` | `120ms` | Pressed/active feedback, border color |
| `--motion-base` | `180ms` | Hover, color, menu, error/success fades |
| `--motion-enter` | `240ms` | Content/state entrances |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entrances |
| `--ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | UI state changes/movement |

Global rules:
- All non-essential movement wrapped in `motion-safe:` or `prefers-reduced-motion` media query; reduced motion keeps instant state changes.
- Hover-only movement gated behind `@media (hover: hover)` / Tailwind v4 hover behavior; no sticky hover states on touch.
- Animate `transform` and `opacity` only for movement; use color/border transitions for feedback.
- No new animation library. No Motion/GSAP, no View Transitions API, no page exit choreography.
- No new website sections or content.

---

## 1. Global Page Entrance and Transitions

### 1.1 Route content entrance
- **Target component:** Public route content wrapper from `(public)/page.tsx`, `about`, `services`, `portfolio`, `contact` and detail pages; excludes homepage hero and priority cover images.
- **Animation behavior:** Subtle `opacity: 0 → 1` and `translateY(6px → 0)` once on content below the primary viewport / LCP element. No stagger.
- **Trigger:** Route component mount on initial load and client-side navigation.
- **Duration and easing:** `240ms`, `--ease-out`, no delay.
- **Mobile behavior:** Same timing; reduce distance to `translateY(4px)`. No horizontal overflow or overlap.
- **Reduced-motion alternative:** No animation; content visible immediately in final position.
- **Performance:** CSS only, transform/opacity only. Exclude hero text and priority cover image to avoid delaying LCP. No JS, no observers, no `will-change`.

### 1.2 Suspense content swap
- **Target component:** Data-bound regions after Suspense resolves (featured projects, service list, portfolio results, contact form, service/project detail content).
- **Animation behavior:** Simple `opacity` fade from `0.98` or `0 → 1`; no movement beyond optional 2px settle. No skeleton-to-content layout animation.
- **Trigger:** Suspense fallback replaced by resolved content.
- **Duration and easing:** `180ms`, `--ease-standard`.
- **Mobile behavior:** Same; no added motion on constrained screens.
- **Reduced-motion alternative:** Instant swap.
- **Performance:** Opacity only; no CLS; content immediately in DOM/focusable; no animation if content is already visible.

**Explicitly not proposed:** full-page crossfade, route exit animations, scroll hijacking, or View Transitions API. They add latency/complexity and risk back/forward scroll restoration.

---

## 2. Header and Navigation

### 2.1 Desktop active navigation indicator
- **Target component:** Active underline in `src/components/layout/Header.tsx`.
- **Animation behavior:** Fade in with slight horizontal scale from center (`scaleX(0.85) → 1`, `opacity 0 → 1`). No width/layout animation.
- **Trigger:** Active route state mounts/changes.
- **Duration and easing:** `150ms`, `--ease-out`.
- **Mobile behavior:** Desktop only; mobile active item uses background/color state, no underline motion.
- **Reduced-motion alternative:** Instant indicator appearance; no transform.
- **Performance:** Transform/opacity only; no layout shift.

### 2.2 Navigation link hover/focus
- **Target component:** Desktop nav links, mobile nav items, footer links.
- **Animation behavior:** Color/background-color transition only. No sliding underline.
- **Trigger:** Hover on hover-capable devices, focus-visible, active press.
- **Duration and easing:** `150ms`, `--ease-standard`.
- **Mobile behavior:** Background/active color changes only; touch does not depend on hover.
- **Reduced-motion alternative:** Instant color/state change (or equivalent short color transition without movement).
- **Performance:** Paint-cheap text color on small areas; focus outline remains immediate.

### 2.3 Header primary CTA
- **Target component:** “Get in Touch” CTA in `Header.tsx`; align with shared button styles.
- **Animation behavior:** Existing slight `2px` lift plus color/shadow change on hover; press resets lift immediately.
- **Trigger:** Hover on hover-capable devices; active press.
- **Duration and easing:** `180ms`, `--ease-out`.
- **Mobile behavior:** No hover lift on touch; color/active feedback only.
- **Reduced-motion alternative:** No translate; color/border state change only.
- **Performance:** Small-area transform; avoid animating `transition-all`; shadow only on hover, not continuously.

### 2.4 Mobile menu panel
- **Target component:** Mobile dropdown in `Header.tsx`.
- **Animation behavior:** On open only: `opacity 0 → 1` and `translateY(-4px → 0)`. No height/grid-row animation; no exit animation unless existing state can be preserved cleanly.
- **Trigger:** Menu button opens.
- **Duration and easing:** `180ms`, `--ease-out`.
- **Mobile behavior:** Mobile only; panel remains inside header flow, does not block scrolling; Escape/focus-return behavior unchanged. Icon swap stays instant (no path morph) for clarity.
- **Reduced-motion alternative:** Instant open/close.
- **Performance:** Small panel transform/opacity; no layout animation; no scroll lock added.

**Header shell:** Keep sticky header static. Do not add hide-on-scroll, shrink, or scroll-listener-driven shadow effects.

---

## 3. Homepage Hero Section

### 3.1 Hero content — remediation
- **Target component:** `src/components/public/HomeHero.tsx`.
- **Animation behavior:** **Remove** word-by-word headline stagger, delayed badge/paragraph/CTA rise, and `opacity: 0` initial states. Copy and CTAs are visible, readable, and interactive at first paint. No entrance animation on `h1` (recommended).
- **Trigger:** None.
- **Duration and easing:** None.
- **Mobile behavior:** Static immediate content.
- **Reduced-motion alternative:** Identical static behavior.
- **Performance:** Improves LCP and removes delayed critical content; reduces layout/compositing work.

### 3.2 Hero visual — remediation
- **Target component:** `src/components/public/HeroVisual.tsx` and related `globals.css` classes.
- **Animation behavior:** **Remove** pointer parallax, 3D stage/layer transforms, infinite float/glow/pulse/dash/progress animations, and persistent `will-change`. Keep the illustration static, preserving existing visual design and brand identity.
- **Trigger:** None.
- **Duration and easing:** None.
- **Mobile behavior:** Static; removes unnecessary client-side pointer effect on all sizes.
- **Reduced-motion alternative:** Already static; also remove `motion-reduce` overrides made obsolete.
- **Performance:** Removes rAF loop, pointer listeners, `getBoundingClientRect`, layer promotions, SVG filter/drop-shadow animation, and blur-based animated glows. Keep the visual content itself unless separately approved for visual simplification.

**Optional if stakeholders want a hero entrance:** only one `opacity` fade of the decorative visual container (`240ms`, `--ease-out`) with critical text untouched. Recommended plan is no hero motion on load.

---

## 4. Service Cards and Service Details

### 4.1 Homepage service pillar cards and shared `Card hoverEffect`
- **Target component:** Service pillar cards in `(public)/page.tsx`; shared `Card` hover state in `src/components/ui/index.tsx`; service list cards in `services/page.tsx`.
- **Animation behavior:** Border-color and shadow state transition; optional subtle `translateY(-2px)` lift. No image/scale animation required.
- **Trigger:** Hover on hover-capable devices.
- **Duration and easing:** `180ms`, `--ease-standard` / `--ease-out` for lift.
- **Mobile behavior:** No lift or hover shadow; focus-visible and link states remain clear.
- **Reduced-motion alternative:** Remove transform; keep instant border/shadow/color feedback.
- **Performance:** Replace `transition-all` with explicit `transition-[border-color,box-shadow,transform]`; hover-only small shadow; no `will-change`.

### 4.2 “Learn more” and card link arrows
- **Target component:** “Learn more →” links on homepage service cards, “View all portfolio projects →”, “Read case study →”.
- **Animation behavior:** Arrow inside a `span` translates `2px` in the link direction; text color transitions.
- **Trigger:** Hover on hover-capable devices and `focus-visible` on link.
- **Duration and easing:** `150ms`, `--ease-out`.
- **Mobile behavior:** No arrow movement; color/active feedback only.
- **Reduced-motion alternative:** No transform; color change only/instant.
- **Performance:** Transform on a small inline span only; no layout movement.

### 4.3 Service list and service detail
- **Target component:** `services/page.tsx`, `services/[slug]/page.tsx`, `ProseText`, service CTA panel.
- **Animation behavior:** No per-card scroll reveals or stagger. Content appears via the shared Suspense swap fade (1.2). Service detail hero/heading and description appear immediately; no entrance that delays reading. Back link uses color transition only.
- **Trigger:** Route mount / Suspense resolution only.
- **Duration and easing:** `180ms`, `--ease-standard`.
- **Mobile behavior:** Same; no scroll-triggered motion.
- **Reduced-motion alternative:** Instant content.
- **Performance:** Keeps pages server-rendered and static; no observers, no client JS for motion.

---

## 5. Portfolio Cards and Filtering

### 5.1 Portfolio project card
- **Target component:** `src/components/public/PublicProjectCard.tsx` and `ProjectCover.tsx`.
- **Animation behavior:** Subtle card lift `translateY(-2px)`, border/shadow transition, and cover image scale `1.02` on card hover. Category, type, featured badges, summary, and tags remain always visible; no hover-only reveal.
- **Trigger:** Hover over card on hover-capable devices.
- **Duration and easing:** Card `180ms`, image `300ms`, `--ease-out`.
- **Mobile behavior:** No lift, scale, or stuck hover; metadata fully visible; active press feedback on links only.
- **Reduced-motion alternative:** No lift/scale; keep border/shadow state change without motion.
- **Performance:** Outer card transform + inner image transform within `overflow-hidden`; no `will-change`; use explicit transition properties; Next/Image dimensions preserved.

### 5.2 Category filter pills
- **Target component:** Filter links in `portfolio/page.tsx`.
- **Animation behavior:** Background/color transition between states; active state appears immediately with no sliding indicator or layout movement.
- **Trigger:** Hover/focus/active.
- **Duration and easing:** `120ms`, `--ease-standard`.
- **Mobile behavior:** Touch active state only; touch targets remain unchanged.
- **Reduced-motion alternative:** Instant color state.
- **Performance:** Paint-only on small controls; no layout animation.

### 5.3 Filter navigation pending and results swap
- **Target component:** Filter links and results region in `portfolio/page.tsx`.
- **Animation behavior:** Filter links show subtle pending feedback (e.g. `opacity: 0.65` or existing count/indicator) while the server navigation is pending; resolved results/empty state fade in with `opacity` only. Keep filter bar structurally stable if categories are available outside the data Suspense boundary. No FLIP, reorder animation, or card move choreography.
- **Trigger:** Clicking a category filter / searchParams navigation; replacing Suspense fallback with resolved results.
- **Duration and easing:** Pending `150ms`, results `180ms`, `--ease-standard`.
- **Mobile behavior:** Same; filter row wraps normally without motion causing overflow.
- **Reduced-motion alternative:** No opacity pulse on pending; instant state/text update and instant results swap.
- **Performance:** Small client wrapper using Next `useLinkStatus` only if necessary (documented in Next 16.5.1); otherwise CSS-only state. Opacity on results container only; no layout measurement or animation of grid children. Existing `aria-live` count remains the source of truth.

### 5.4 Empty state
- **Target component:** `EmptyState` within portfolio results.
- **Animation behavior:** Uses the same results fade (1.2 / 5.3) only; no additional bounce/slide.
- **Trigger:** Results resolve to empty.
- **Duration and easing:** `180ms`, `--ease-standard`.
- **Mobile behavior:** Same.
- **Reduced-motion alternative:** Instant display.
- **Performance:** Opacity only.

---

## 6. Case Study Pages and Image Galleries

### 6.1 Case study cover and content
- **Target component:** `portfolio/[slug]/page.tsx`, `ProjectCover` priority image, prose/sidebar cards.
- **Animation behavior:** No entrance animation on cover image or critical title to protect LCP. Content region may use shared Suspense swap fade, but avoid animating priority cover. No scroll-triggered reveals.
- **Trigger:** None for cover/title; Suspense resolution only for non-critical content.
- **Duration and easing:** `180ms`, `--ease-standard` where applicable.
- **Mobile behavior:** Static immediate content.
- **Reduced-motion alternative:** Instant content.
- **Performance:** Preserves LCP; no layout shift; gallery and cards remain server-rendered.

### 6.2 Project gallery images
- **Target component:** `src/components/public/ProjectGallery.tsx`.
- **Animation behavior:** Subtle hover zoom `scale(1.02)` inside existing `overflow-hidden` container; no cropping change or misleading distortion; captions remain static. No auto-rotation. **Do not add a lightbox** unless separately approved; current gallery has none and it is outside this motion plan.
- **Trigger:** Hover on hover-capable devices.
- **Duration and easing:** `300ms`, `--ease-out`.
- **Mobile behavior:** No zoom; static images and captions fully visible.
- **Reduced-motion alternative:** No transform; images static.
- **Performance:** Transform on image only; no filter/shadow animation; aspect-ratio container prevents CLS. No fade-on-load JavaScript; keep static `bg-slate-100` placeholder.

### 6.3 Case study links
- **Target component:** Back link, “Visit Live Demo”, “View Public Repository”, sidebar CTA.
- **Animation behavior:** Color transition for links; optional `2px` arrow translate for arrow spans on hover/focus-visible as in 4.2. Sidebar CTA uses shared button interaction.
- **Trigger:** Hover-capable hover, focus-visible, active.
- **Duration and easing:** `150ms`, `--ease-out`.
- **Mobile behavior:** No transform.
- **Reduced-motion alternative:** Color only/instant.
- **Performance:** Small text/transform only.

---

## 7. Contact Form Interactions

### 7.1 Form fields
- **Target component:** Inputs, select, textarea in `src/components/forms/InquiryForm.tsx`.
- **Animation behavior:** Border color transitions on focus; focus ring appears immediately and is never delayed/animated away. No hover movement.
- **Trigger:** Focus, hover-capable hover.
- **Duration and easing:** `120ms`, `--ease-standard`.
- **Mobile behavior:** Same focus feedback; no hover-only styling.
- **Reduced-motion alternative:** Instant border/focus state; focus outline/ring always immediate.
- **Performance:** Color paint only on input borders; `outline-none` remains paired with existing visible focus ring and global focus-visible policy.

### 7.2 Error alert and field validation states
- **Target component:** Error banner, field error messages, invalid field borders.
- **Animation behavior:** Error banner fades in via opacity only; field error text and red border appear immediately. No height/layout animation, no shake effect. Information is conveyed by text, color, `aria-invalid`, and `aria-describedby`, not motion.
- **Trigger:** Failed submission / validation response.
- **Duration and easing:** `180ms`, `--ease-out` (banner opacity only).
- **Mobile behavior:** Same; no motion required.
- **Reduced-motion alternative:** Instant display.
- **Performance:** Opacity on small alert; avoid animating layout or `height`; existing layout shift from messages is minimal and not animated.

### 7.3 Submit state
- **Target component:** Submit button in `InquiryForm.tsx`.
- **Animation behavior:** Immediate disabled state (existing opacity + disabled pointer-events) and text change to “Submitting...”; no indefinite spinning icon required. Button pressed feedback follows shared button behavior.
- **Trigger:** Form submit.
- **Duration and easing:** `120ms` state transition; no artificial delay.
- **Mobile behavior:** Same; full-width button remains touch-accessible; status announced via existing live region.
- **Reduced-motion alternative:** Same static disabled/text state.
- **Performance:** No animation loop; no JS timing changes.

### 7.4 Success state
- **Target component:** Success `Card` and confirmation checkmark in `InquiryForm.tsx`.
- **Animation behavior:** Success panel fades in and settles `translateY(4px → 0)`; checkmark circle optional one-time `scale(0.92 → 1)`; no confetti, loops, or continuous motion. On completion, move focus to the success heading/status appropriately.
- **Trigger:** Successful response replaces form.
- **Duration and easing:** Panel `240ms`, checkmark `200ms`, `--ease-out`.
- **Mobile behavior:** Same; 4px movement only.
- **Reduced-motion alternative:** Instant panel and static checkmark.
- **Performance:** Transform/opacity on small elements; previous form unmounts cleanly; no lingering animation timers.

---

## 8. Buttons, Links and Interactive Elements

### 8.1 Shared buttons (`Button`, `ButtonLink`, `buttonStyles`)
- **Target component:** `src/components/ui/index.tsx` and callers.
- **Animation behavior:** Background/border/color transition plus optional `2px` hover lift on primary/header/hero CTAs; pressed state removes lift immediately with darker background. Disabled state static.
- **Trigger:** Hover-capable hover, focus-visible, active press, disabled.
- **Duration and easing:** `120ms` color/state, `180ms` lift, `--ease-out` / `--ease-standard`.
- **Mobile behavior:** No hover lift; active/pressed color feedback only; touch targets unchanged.
- **Reduced-motion alternative:** No transform; instant or short color state change.
- **Performance:** Replace `transition-all` with explicit `transition-[background-color,border-color,color,box-shadow,transform,opacity]`; avoid shadow animation except small hover state; no layout shift.

### 8.2 Inline, footer, and card text links
- **Target component:** Footer links, card title links, inline CTA links, back links.
- **Animation behavior:** Color transition; arrow movement `2px` only for dedicated arrow spans on hover/focus-visible. No animated underline slide.
- **Trigger:** Hover-capable hover, focus-visible.
- **Duration and easing:** `150ms`, `--ease-out`.
- **Mobile behavior:** No arrow movement; color/active feedback only.
- **Reduced-motion alternative:** No transform; instant/color transition.
- **Performance:** Transform/color on small spans only; focus outline remains untouched.

### 8.3 Focus, skip link, logo
- **Target component:** Global focus-visible rule, skip link in `PublicShell.tsx`, `BrandLogo`.
- **Animation behavior:** No animation on focus appearance; skip link appears instantly on focus; logo remains static. No animated focus outlines.
- **Trigger:** Keyboard focus.
- **Duration and easing:** None.
- **Mobile behavior:** Unchanged.
- **Reduced-motion alternative:** Same.
- **Performance:** Zero animation cost; preserves accessibility.

---

## 9. Loading and Skeleton States

### 9.1 Branded route loader (`BrandLoading`)
- **Target component:** `src/components/ui/BrandLoading.tsx`, `app/loading.tsx`, `(public)/loading.tsx`, admin loading shell.
- **Animation behavior:** Simplify to a restrained lockup: remove per-letter blur/stagger and glow pulse; use a single short fade-in for the lockup and one subtle indeterminate progress-line sweep (or opacity pulse) using transform/opacity only. Keep `role="status"` and one stable screen-reader label.
- **Trigger:** Route segment loading boundary mounting.
- **Duration and easing:** Lockup fade `180ms`, `--ease-out`; progress loop `1.4s`, `--ease-standard` infinite only while loading.
- **Mobile behavior:** Same simplified motion; no heavy blur/glow pulse.
- **Reduced-motion alternative:** Static wordmark + static progress bar (no sweep/pulse); screen-reader status preserved.
- **Performance:** Removes blur filter animation, letter delay chain, and layered glow loop; stops when component unmounts; no `will-change` unless actively looping small transform.

### 9.2 Suspense skeleton groups
- **Target component:** `FeaturedProjectsSkeleton` (`page.tsx`), `ServiceListSkeleton` (`services/page.tsx`), `ServiceDetailSkeleton`, `PortfolioSkeleton` (`portfolio/page.tsx`), `ProjectDetailSkeleton`, `InquiryFormSkeleton` (`contact/page.tsx`).
- **Animation behavior:** Shared skeleton styling with gentle opacity pulse (`1 → 0.55 → 1`) on small blocks; no gradient shimmer, no background-position animation, no blur. Skeleton wrapper exposes `role="status"` and `aria-busy="true"` with visually hidden loading text; visual placeholder nodes remain `aria-hidden`. Match final card/image/form dimensions as closely as possible.
- **Trigger:** Suspense fallback while data resolves.
- **Duration and easing:** `1.6s`, `--ease-standard`, iterative while loading; stops on unmount.
- **Mobile behavior:** Same; static grid sizing matches final responsive layout to avoid shifting.
- **Reduced-motion alternative:** Static `bg-slate-100` blocks, no pulse animation.
- **Performance:** Opacity-only pulse on small blocks; no layout animation; no infinite loops after content loads; avoids heavy blur/gradient repaint.

### 9.3 Inline `LoadingSpinner`
- **Target component:** `src/components/ui/LoadingSpinner.tsx`.
- **Animation behavior:** Keep simple rotating ring (`transform: rotate`) where used; add `motion-reduce:animate-none`; label remains visible and announced.
- **Trigger:** Inline loading state active.
- **Duration and easing:** `0.8s linear infinite` while active.
- **Mobile behavior:** Same; compact size unchanged.
- **Reduced-motion alternative:** Static ring with visible loading label.
- **Performance:** Transform-only, small element, unmounts with loading state; existing test expecting `animate-spin` remains compatible.

---

## Prioritized Implementation Plan

### P0 — Foundation and remediation (must happen first)
1. **Add motion tokens and global motion policy** in `globals.css`:
   - duration/easing variables
   - global reduced-motion simplification for skeleton/loader/spinner
   - hover-capable gating conventions
   - preserve focus-visible styles untouched.
2. **Remediate homepage hero and `HeroVisual`:**
   - remove delayed/opacity-zero critical copy animations
   - remove pointer parallax, floating/glow/pulse/dash/progress loops
   - remove persistent `will-change` and expensive animated filters/blur layers.
3. **Simplify `BrandLoading`:**
   - remove letter blur/stagger and glow pulse
   - use restrained transform/opacity loader
   - retain status announcement and reduced-motion static fallback.
4. **Fix skeleton and spinner accessibility/performance:**
   - add status/`aria-busy` semantics to skeleton wrappers
   - add reduced-motion handling to `animate-pulse` and spinner
   - align skeleton dimensions with final layouts.

### P1 — Shared interaction layer and core route UX
5. **Refactor shared button/card styles:**
   - replace `transition-all` with explicit properties
   - unify hover lift/timing and pressed feedback
   - gate transforms for touch/reduced motion.
6. **Header and navigation:**
   - active indicator transition
   - nav/footer link color transitions
   - mobile menu open animation with unchanged Escape/focus behavior
   - no sticky scroll-hide or shrink effects.
7. **Route content entrance utility and Suspense content fade:**
   - apply only to non-LCP content
   - no exit animations or scroll restoration changes.
8. **Services and portfolio:**
   - card hover states, image scale `1.02`, arrow micro-transitions
   - filter pill states and pending/results feedback
   - no layout reorder choreography, no hover-only metadata reveals.
9. **Case study gallery polish:**
   - subtle hover zoom only, no lightbox scope creep, no auto-play.
10. **Contact form states:**
    - focus border transitions with immediate ring
    - error/success subtle opacity/translate feedback
    - no shake, no layout animation, no decorative spinner requirement.

### P2 — Verification and quality hardening
11. **Reduced-motion verification:** Playwright `emulateMedia({ reducedMotion: "reduce" })` across all seven public routes; confirm content visible, no loops, focus intact.
12. **Interaction verification:** keyboard tab order, focus visibility during/after transitions, Escape on mobile menu, form validation/success focus behavior, category filter pending state.
13. **Performance checks:** DevTools/lab verification for layout shift, paint/layer cost, no leftover rAF/listeners/loops; confirm existing CWV budgets remain satisfied.
14. **Accessibility regression:** run existing axe suite after finite animations settle; confirm no new contrast/transient issues.
15. **Mobile/tablet/desktop checks:** no horizontal overflow, no stuck hover, no clipped content at common breakpoints and zoomed text.

### Expected files affected
- `src/app/globals.css`
- `src/components/public/HomeHero.tsx`, `HeroVisual.tsx`
- `src/components/layout/Header.tsx`, `Footer.tsx`
- `src/components/ui/index.tsx`, `BrandLoading.tsx`, `LoadingSpinner.tsx` (plus a shared skeleton primitive if approved)
- `src/components/public/PublicProjectCard.tsx`, `ProjectCover.tsx`, `ProjectGallery.tsx`
- `src/components/forms/InquiryForm.tsx`
- Public route files as needed: `(public)/page.tsx`, `about/page.tsx`, `services/page.tsx`, `services/[slug]/page.tsx`, `portfolio/page.tsx`, `portfolio/[slug]/page.tsx`, `contact/page.tsx`, `loading.tsx`
- Optional small client filter pending wrapper only if `useLinkStatus` is approved for the portfolio filter UX.

### Dependencies and scope decisions
- **No new dependencies proposed.** Use Tailwind utilities + existing global CSS.
- **No Motion/GSAP.** Current needs are simple state transitions and one-time entrances; CSS is sufficient.
- **No View Transitions API.** Not needed and adds risk around navigation/scroll restoration.
- **No new lightbox, carousel, scroll-hijacking, parallax, or decorative loops.**
- **No website sections invented.**

This plan is ready for review. Please approve or request adjustments before implementation.
