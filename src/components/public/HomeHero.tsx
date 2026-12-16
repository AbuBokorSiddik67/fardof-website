import { ButtonLink, Container } from "@/components/ui";
import { HeroVisual } from "@/components/public/HeroVisual";

/**
 * Home hero: server-rendered copy and a static decorative illustration.
 * Critical copy and CTAs render immediately without entrance animation.
 */
export function HomeHero() {
  return (
    <section className="relative overflow-hidden border-b border-slate-100 bg-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-40 -top-28 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(229,9,38,0.12),transparent_65%)]" />
        <div className="absolute -left-44 bottom-0 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(15,23,42,0.06),transparent_70%)]" />
      </div>

      <Container>
        <div className="relative grid items-center gap-12 py-14 sm:gap-14 sm:py-16 md:py-20 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-10 lg:py-24 xl:gap-16">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-soft/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-hover">
              <span className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_4px_rgba(229,9,38,0.12)]" />
              Technology Partner
            </span>

            <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.04] tracking-[-0.035em] text-slate-900 sm:text-5xl lg:text-[3rem] xl:text-[3.05rem]">
              Engineering modern software, AI automation, and secure cloud platforms.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              We help businesses build production-ready applications, implement
              intelligent automation workflows, and ensure robust application
              security and cloud infrastructure.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink
                href="/contact"
                size="lg"
                variant="primary"
                className="group gap-2 shadow-[0_16px_34px_-16px_rgba(229,9,38,0.75)] hover:shadow-[0_20px_40px_-16px_rgba(229,9,38,0.8)]"
              >
                Start an Inquiry
                <span
                  aria-hidden="true"
                  className="transition-[translate] duration-[var(--motion-fast)] ease-[var(--ease-out)] motion-safe:group-hover:translate-x-0.5 motion-safe:group-focus-visible:translate-x-0.5"
                >
                  →
                </span>
              </ButtonLink>
              <ButtonLink
                href="/portfolio"
                size="lg"
                variant="outline"
                className="group gap-2 bg-white hover:border-brand-border hover:bg-brand-soft/60 hover:text-brand-hover"
              >
                Explore Case Studies
                <span
                  aria-hidden="true"
                  className="transition-[translate] duration-[var(--motion-fast)] ease-[var(--ease-out)] motion-safe:group-hover:translate-x-0.5 motion-safe:group-focus-visible:translate-x-0.5"
                >
                  →
                </span>
              </ButtonLink>
            </div>
          </div>

          <div className="relative lg:pl-2">
            <HeroVisual />
          </div>
        </div>
      </Container>
    </section>
  );
}
