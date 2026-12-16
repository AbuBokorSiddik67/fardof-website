"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";

export interface HeroSlideImage {
  src: string;
  alt: string;
}

export interface HeroSlide {
  id: string;
  /** Short sequence label shown in the stat-like block, e.g. "01". */
  index: string;
  /** Existing service pillar name. */
  title: string;
  /** Short supporting highlight taken from approved service copy. */
  highlight: string;
  highlightLabel: string;
  primaryImage: HeroSlideImage;
  secondaryImage: HeroSlideImage;
}

const AUTOPLAY_INTERVAL_MS = 6000;

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function subscribePageVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

function getPageHidden() {
  return document.hidden;
}

function getServerSnapshotFalse() {
  return false;
}

interface HeroCarouselProps {
  slides: HeroSlide[];
}

/**
 * Visual-only hero carousel. The hero headline and CTAs stay static outside
 * this island so critical content is never delayed or auto-advanced.
 *
 * Autoplay pauses on hover, focus-within, and tab-hidden, can be stopped with
 * the visible pause control, and does not start when the visitor prefers
 * reduced motion.
 */
export function HeroCarousel({ slides }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerSnapshotFalse,
  );
  const isPageHidden = useSyncExternalStore(
    subscribePageVisibility,
    getPageHidden,
    getServerSnapshotFalse,
  );

  const slideCount = slides.length;

  const goTo = useCallback(
    (index: number) => {
      if (slideCount === 0) return;
      setActiveIndex(((index % slideCount) + slideCount) % slideCount);
    },
    [slideCount],
  );

  // Autoplay never starts under reduced motion, while the tab is hidden,
  // during hover/focus, or after the visitor presses the pause control.
  useEffect(() => {
    if (
      prefersReducedMotion ||
      isPaused ||
      isHovered ||
      isFocusWithin ||
      isPageHidden ||
      slideCount < 2
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slideCount);
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [
    activeIndex,
    isFocusWithin,
    isHovered,
    isPageHidden,
    isPaused,
    prefersReducedMotion,
    slideCount,
  ]);

  if (slideCount === 0) return null;

  const activeSlide = slides[activeIndex];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Service highlights"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          goTo(activeIndex - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          goTo(activeIndex + 1);
        } else if (event.key === "Home") {
          event.preventDefault();
          goTo(0);
        } else if (event.key === "End") {
          event.preventDefault();
          goTo(slideCount - 1);
        }
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setIsHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setIsHovered(false);
      }}
      onFocusCapture={() => setIsFocusWithin(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsFocusWithin(false);
        }
      }}
      className="relative mx-auto w-full max-w-[34rem] rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
    >
      <div className="grid">
        {slides.map((slide, slideIndex) => {
          const isActive = slideIndex === activeIndex;

          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slideIndex + 1} of ${slideCount}: ${slide.title}`}
              aria-hidden={!isActive}
              inert={!isActive}
              className={`col-start-1 row-start-1 transition-[opacity,translate] duration-500 ease-[var(--ease-out)] motion-reduce:transition-none ${
                isActive
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-2 opacity-0"
              }`}
            >
              <div className="grid grid-cols-2 items-center gap-x-3 sm:gap-x-5">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-200 shadow-[0_24px_50px_-28px_rgba(15,23,42,0.5)] ring-1 ring-slate-900/5">
                  <Image
                    src={slide.primaryImage.src}
                    alt={slide.primaryImage.alt}
                    fill
                    sizes="(max-width: 1023px) 45vw, 260px"
                    className="object-cover"
                    preload={slideIndex === 0}
                    loading={slideIndex === 0 ? "eager" : "lazy"}
                  />
                </div>

                <div className="flex flex-col items-center justify-center px-1 text-center">
                  <span className="text-2xl font-bold leading-none tracking-tight text-slate-900 sm:text-3xl">
                    {slide.index}
                  </span>
                  <span className="mt-2 max-w-[11rem] text-xs font-medium leading-snug text-slate-600 sm:text-sm">
                    {slide.title}
                  </span>
                </div>

                <div className="flex flex-col items-center justify-center px-1 py-3 text-center sm:py-4">
                  <span className="text-lg font-bold leading-tight tracking-tight text-slate-900 sm:text-2xl">
                    {slide.highlight}
                  </span>
                  <span className="mt-1.5 text-xs font-medium leading-snug text-slate-600 sm:text-sm">
                    {slide.highlightLabel}
                  </span>
                </div>

                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-200 shadow-[0_24px_50px_-28px_rgba(15,23,42,0.5)] ring-1 ring-slate-900/5">
                  <Image
                    src={slide.secondaryImage.src}
                    alt={slide.secondaryImage.alt}
                    fill
                    sizes="(max-width: 1023px) 45vw, 260px"
                    className="object-cover"
                    loading={slideIndex === 0 ? "eager" : "lazy"}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-center gap-0.5 sm:mt-6">
        {slides.map((slide, slideIndex) => {
          const isActive = slideIndex === activeIndex;

          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(slideIndex)}
              aria-label={`Show slide ${slideIndex + 1}: ${slide.title}`}
              aria-current={isActive ? "true" : undefined}
              className="group flex h-8 w-8 items-center justify-center rounded-full"
            >
              <span
                className={`block h-2 w-2 rounded-full transition-[background-color,scale] duration-300 ease-[var(--ease-standard)] motion-reduce:transition-none ${
                  isActive
                    ? "scale-125 bg-brand"
                    : "bg-slate-300 group-hover:bg-slate-400"
                }`}
              />
            </button>
          );
        })}

        {!prefersReducedMotion && (
          <>
            <span aria-hidden="true" className="mx-1 h-4 w-px bg-slate-200" />

            <button
              type="button"
              onClick={() => setIsPaused((paused) => !paused)}
              aria-label={isPaused ? "Play hero carousel" : "Pause hero carousel"}
              title={isPaused ? "Play carousel" : "Pause carousel"}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] hover:border-brand-border hover:text-brand"
            >
              {isPaused ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 12 12"
                  className="h-3 w-3 translate-x-px"
                  fill="currentColor"
                >
                  <path d="M3 1.75 10 6l-7 4.25V1.75Z" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 12 12"
                  className="h-3 w-3"
                  fill="currentColor"
                >
                  <rect x="2.25" y="1.75" width="2.5" height="8.5" rx="0.75" />
                  <rect x="7.25" y="1.75" width="2.5" height="8.5" rx="0.75" />
                </svg>
              )}
            </button>
          </>
        )}
      </div>

      <p
        className="sr-only"
        aria-live={isPaused || prefersReducedMotion ? "polite" : "off"}
        aria-atomic="true"
      >
        Slide {activeIndex + 1} of {slideCount}: {activeSlide.title}
      </p>
    </section>
  );
}
