import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Container, ButtonLink, Card, Badge, SectionHeading } from "@/components/ui";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { buildPageMetadata, DEFAULT_TITLE } from "@/lib/seo";
import { EmptyState } from "@/components/public/EmptyState";
import { HomeHero } from "@/components/public/HomeHero";
import { PublicProjectCard } from "@/components/public/PublicProjectCard";
import { listFeaturedPublicProjects } from "@/modules/portfolio/application/public-project-queries";

function FeaturedProjectsSkeleton() {
  return (
    <LoadingRegion label="Loading featured projects…">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <Skeleton className="mb-5 h-44 rounded-lg bg-slate-100" />
            <Skeleton className="mb-3 h-5 w-2/3 rounded bg-slate-100" />
            <Skeleton className="mb-2 h-4 w-full rounded bg-slate-100" />
            <Skeleton className="h-4 w-5/6 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

async function FeaturedProjects() {
  await connection();
  const projects = await listFeaturedPublicProjects();

  if (projects.length === 0) {
    return (
      <div className="results-fade-in">
        <EmptyState
          title="Featured projects are coming soon"
          description="We publish case studies only after the work and its description have been reviewed. In the meantime, you can browse the full portfolio."
          actionLabel="View portfolio"
          actionHref="/portfolio"
        />
      </div>
    );
  }

  return (
    <div className="results-fade-in grid grid-cols-1 gap-8 md:grid-cols-3">
      {projects.map((project) => (
        <PublicProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}

export const metadata: Metadata = buildPageMetadata({
  title: DEFAULT_TITLE,
  description:
    "Engineering modern software, AI automation, and secure cloud platforms for growing businesses.",
  path: "/",
});

export default function Home() {
  return (
    <div>
      {/* 1. Hero Section */}
      <HomeHero />

      {/* 2. Trust Indicators */}
      <section className="py-10 bg-white border-b border-slate-100 text-center">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-6">
            Engineering Excellence Across Core Domains
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-slate-700 font-medium text-sm">
            <div className="p-4 bg-slate-50 rounded-lg">Full-Stack Next.js Architecture</div>
            <div className="p-4 bg-slate-50 rounded-lg">Type-Safe & Scalable Systems</div>
            <div className="p-4 bg-slate-50 rounded-lg">Automated AI & Data Pipelines</div>
            <div className="p-4 bg-slate-50 rounded-lg">DevSecOps & Cloud Compliance</div>
          </div>
        </Container>
      </section>

      {/* 3. Three Service Pillars */}
      <section className="py-20 bg-white">
        <Container>
          <SectionHeading
            badge="Services"
            title="Our Three Service Pillars"
            subtitle="Targeted technology expertise tailored for scalable business growth."
            centered
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card hoverEffect className="flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-lg bg-brand-soft text-brand flex items-center justify-center font-bold text-xl mb-6">
                  01
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Software Engineering</h3>
                <p className="text-slate-600 text-sm mb-4">
                  Full-stack web applications, REST/GraphQL APIs, and custom enterprise software built with Next.js, React, TypeScript, and clean modular architecture.
                </p>
              </div>
              <Link
                href="/services/software-engineering"
                className="group/link inline-flex items-center gap-1 self-start text-sm font-semibold text-brand transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] hover:text-brand-hover focus-visible:text-brand-hover active:text-brand-dark"
              >
                Learn more
                <span
                  aria-hidden="true"
                  className="transition-[translate] duration-[var(--motion-fast)] ease-[var(--ease-out)] motion-safe:group-hover/link:translate-x-0.5 motion-safe:group-focus-visible/link:translate-x-0.5"
                >
                  &rarr;
                </span>
              </Link>
            </Card>

            <Card hoverEffect className="flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-lg bg-brand-soft text-brand flex items-center justify-center font-bold text-xl mb-6">
                  02
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">AI Engineering & Automation</h3>
                <p className="text-slate-600 text-sm mb-4">
                  Custom AI integration, Large Language Model applications, RAG pipelines, and automated workflow optimization for business process speed.
                </p>
              </div>
              <Link
                href="/services/ai-engineering-automation"
                className="group/link inline-flex items-center gap-1 self-start text-sm font-semibold text-brand transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] hover:text-brand-hover focus-visible:text-brand-hover active:text-brand-dark"
              >
                Learn more
                <span
                  aria-hidden="true"
                  className="transition-[translate] duration-[var(--motion-fast)] ease-[var(--ease-out)] motion-safe:group-hover/link:translate-x-0.5 motion-safe:group-focus-visible/link:translate-x-0.5"
                >
                  &rarr;
                </span>
              </Link>
            </Card>

            <Card hoverEffect className="flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-lg bg-brand-soft text-brand flex items-center justify-center font-bold text-xl mb-6">
                  03
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Cloud, DevOps & AppSec</h3>
                <p className="text-slate-600 text-sm mb-4">
                  Automated CI/CD pipelines, Infrastructure as Code (IaC), container orchestration, cloud deployment, and application security audits.
                </p>
              </div>
              <Link
                href="/services/cloud-devops-appsec"
                className="group/link inline-flex items-center gap-1 self-start text-sm font-semibold text-brand transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] hover:text-brand-hover focus-visible:text-brand-hover active:text-brand-dark"
              >
                Learn more
                <span
                  aria-hidden="true"
                  className="transition-[translate] duration-[var(--motion-fast)] ease-[var(--ease-out)] motion-safe:group-hover/link:translate-x-0.5 motion-safe:group-focus-visible/link:translate-x-0.5"
                >
                  &rarr;
                </span>
              </Link>
            </Card>
          </div>
        </Container>
      </section>

      {/* 4. Featured Portfolio Projects */}
      <section className="py-20 bg-slate-50 border-t border-b border-slate-200">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
            <div>
              <Badge variant="brand" className="mb-3">Featured Work</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Featured Case Studies</h2>
              <p className="mt-2 text-slate-600">Published projects with engineering case studies. Each project is labelled by its actual type of work.</p>
            </div>
            <Link
              href="/portfolio"
              className="group/link mt-4 inline-flex items-center gap-1 self-start text-sm font-semibold text-brand transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] hover:text-brand-hover focus-visible:text-brand-hover active:text-brand-dark md:mt-0"
            >
              View all portfolio projects
              <span
                aria-hidden="true"
                className="transition-[translate] duration-[var(--motion-fast)] ease-[var(--ease-out)] motion-safe:group-hover/link:translate-x-0.5 motion-safe:group-focus-visible/link:translate-x-0.5"
              >
                &rarr;
              </span>
            </Link>
          </div>

          <Suspense fallback={<FeaturedProjectsSkeleton />}>
            <FeaturedProjects />
          </Suspense>
        </Container>
      </section>

      {/* 5. How We Work */}
      <section className="py-20 bg-white">
        <Container>
          <SectionHeading
            badge="Process"
            title="How We Deliver Projects"
            subtitle="A disciplined, engineering-first approach from concept to production."
            centered
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 border border-slate-200 rounded-xl">
              <span className="text-xs font-bold text-brand uppercase tracking-widest">Phase 1</span>
              <h4 className="text-lg font-bold text-slate-900 mt-2 mb-2">Discovery & Architecture</h4>
              <p className="text-sm text-slate-600">Analyze requirements, design modular data models, and set security boundaries.</p>
            </div>
            <div className="p-6 border border-slate-200 rounded-xl">
              <span className="text-xs font-bold text-brand uppercase tracking-widest">Phase 2</span>
              <h4 className="text-lg font-bold text-slate-900 mt-2 mb-2">Agile Implementation</h4>
              <p className="text-sm text-slate-600">Iterative sprint development with strict type-checking, clean code, and modular components.</p>
            </div>
            <div className="p-6 border border-slate-200 rounded-xl">
              <span className="text-xs font-bold text-brand uppercase tracking-widest">Phase 3</span>
              <h4 className="text-lg font-bold text-slate-900 mt-2 mb-2">Testing & Hardening</h4>
              <p className="text-sm text-slate-600">Automated unit/integration tests, security scanning, and rate limiting validation.</p>
            </div>
            <div className="p-6 border border-slate-200 rounded-xl">
              <span className="text-xs font-bold text-brand uppercase tracking-widest">Phase 4</span>
              <h4 className="text-lg font-bold text-slate-900 mt-2 mb-2">Deploy & Maintain</h4>
              <p className="text-sm text-slate-600">CI/CD automation, production database migrations, monitoring, and ongoing support.</p>
            </div>
          </div>
        </Container>
      </section>

      {/* 6. Contact CTA */}
      <section className="py-16 bg-slate-900 text-white">
        <Container className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight">Have a project in mind?</h2>
          <p className="mt-4 text-slate-300 max-w-xl mx-auto text-base">
            Whether you need custom web application development, AI workflow automation, or cloud infrastructure hardening, we are ready to assist.
          </p>
          <div className="mt-8">
            <ButtonLink href="/contact" size="lg" variant="primary">
              Submit an Inquiry
            </ButtonLink>
          </div>
        </Container>
      </section>
    </div>
  );
}
