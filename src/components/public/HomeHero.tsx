import Link from "next/link";
import { Container } from "@/components/ui";
import { HeroCarousel, type HeroSlide } from "@/components/public/HeroCarousel";

const RING_RADII = Array.from({ length: 18 }, (_, index) => 90 + index * 62);

/**
 * Hero visuals use local, self-hosted Unsplash photos (Unsplash License).
 * Sources are documented in public/hero/README.md.
 */
const HERO_SLIDES: HeroSlide[] = [
  {
    id: "software-engineering",
    index: "01",
    title: "Software Engineering",
    highlight: "Full-Stack",
    highlightLabel: "Web & APIs",
    primaryImage: {
      src: "/hero/software-team.jpg",
      alt: "Engineering team collaborating on software at a shared desk",
    },
    secondaryImage: {
      src: "/hero/software-code.jpg",
      alt: "Software code reflected in glasses in front of monitors",
    },
  },
  {
    id: "ai-engineering-automation",
    index: "02",
    title: "AI Engineering & Automation",
    highlight: "RAG & LLM",
    highlightLabel: "Automated workflows",
    primaryImage: {
      src: "/hero/ai-workshop.jpg",
      alt: "Team planning workflow improvements together at a whiteboard",
    },
    secondaryImage: {
      src: "/hero/ai-dashboard.jpg",
      alt: "Analytics dashboard showing product performance charts",
    },
  },
  {
    id: "cloud-devops-appsec",
    index: "03",
    title: "Cloud, DevOps & AppSec",
    highlight: "CI/CD & IaC",
    highlightLabel: "Cloud & security",
    primaryImage: {
      src: "/hero/cloud-engineer.jpg",
      alt: "Engineer working on a laptop beside connected hardware systems",
    },
    secondaryImage: {
      src: "/hero/cloud-infrastructure.jpg",
      alt: "Server racks with network cabling in a data center",
    },
  },
];

function HeroBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#f8fafc_0%,#f4f7fb_55%,#eef2f7_100%)]" />

      {/* Concentric rings radiating from behind the visual collage. */}
      <svg
        className="absolute -right-56 top-1/2 h-[52rem] w-[52rem] -translate-y-1/2 text-brand/[0.06] sm:-right-40 sm:h-[66rem] sm:w-[66rem] lg:-right-36"
        viewBox="0 0 1200 1200"
        fill="none"
      >
        {RING_RADII.map((radius) => (
          <circle
            key={radius}
            cx="600"
            cy="600"
            r={radius}
            stroke="currentColor"
            strokeWidth="1.4"
          />
        ))}
      </svg>

      {/* Soft white curve below the hero, matching the approved composition. */}
      <svg
        className="absolute bottom-0 left-0 h-12 w-full sm:h-16 lg:h-20"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
      >
        <path
          d="M0 76C240 30 480 12 720 12C960 12 1200 30 1440 76V100H0V76Z"
          fill="#ffffff"
        />
      </svg>
    </div>
  );
}

/**
 * Home hero: server-rendered copy and CTAs on the left, with a client-side
 * visual carousel on the right. Critical copy renders immediately and is
 * never auto-rotated or delayed behind animation.
 */
export function HomeHero() {
  return (
    <section className="relative overflow-hidden">
      <HeroBackdrop />

      <Container>
        <div className="relative grid items-center gap-10 py-12 pb-20 sm:gap-12 sm:py-16 sm:pb-24 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-8 lg:py-20 lg:pb-28 xl:gap-14">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-soft/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-hover">
              <span className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_4px_rgba(229,9,38,0.12)]" />
              Technology Partner
            </span>

            <h1 className="mt-5 text-balance text-[2.35rem] font-bold leading-[1.08] tracking-[-0.03em] text-slate-900 sm:mt-6 sm:text-5xl lg:text-[3rem] xl:text-[3.35rem]">
              Engineering modern software, AI automation, and secure cloud platforms.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:mt-6 sm:text-lg">
              We help businesses build production-ready applications, implement
              intelligent automation workflows, and ensure robust application
              security and cloud infrastructure.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center">
              <Link
                href="/contact"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_34px_-16px_rgba(229,9,38,0.75)] transition-[background-color,box-shadow,translate] duration-[var(--motion-base)] ease-[var(--ease-standard)] hover:bg-brand-hover hover:shadow-[0_20px_40px_-16px_rgba(229,9,38,0.8)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:bg-brand-dark motion-safe:hover:-translate-y-0.5 active:translate-y-0 sm:text-base"
              >
                Start an Inquiry
                <span
                  aria-hidden="true"
                  className="transition-[translate] duration-[var(--motion-fast)] ease-[var(--ease-out)] motion-safe:group-hover:translate-x-0.5 motion-safe:group-focus-visible:translate-x-0.5"
                >
                  →
                </span>
              </Link>
              <Link
                href="/portfolio"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white/90 px-6 py-3 text-sm font-semibold text-slate-800 transition-[background-color,border-color,color,translate] duration-[var(--motion-base)] ease-[var(--ease-standard)] hover:border-brand-border hover:bg-brand-soft/60 hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:bg-brand-soft motion-safe:hover:-translate-y-0.5 active:translate-y-0 sm:text-base"
              >
                Explore Case Studies
                <span
                  aria-hidden="true"
                  className="transition-[translate] duration-[var(--motion-fast)] ease-[var(--ease-out)] motion-safe:group-hover:translate-x-0.5 motion-safe:group-focus-visible:translate-x-0.5"
                >
                  →
                </span>
              </Link>
            </div>
          </div>

          <div className="relative z-10">
            <HeroCarousel slides={HERO_SLIDES} />
          </div>
        </div>
      </Container>
    </section>
  );
}
