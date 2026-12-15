import { Container, SectionHeading, Card, ButtonLink } from "@/components/ui";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "About us",
  description:
    "Learn about our mission, engineering philosophy, and core software, AI, and cloud expertise.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="py-16 md:py-24">
      <Container>
        {/* Header */}
        <div className="max-w-3xl mb-16">
          <SectionHeading
            as="h1"
            badge="Company"
            title="Building High-Impact Technology Solutions"
            subtitle="FARDOF is a hybrid technology company specializing in custom software development, artificial intelligence integration, and cloud infrastructure security."
          />
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          <Card className="p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Our Mission</h3>
            <p className="text-slate-600 leading-relaxed text-sm">
              To deliver resilient, maintainable, and secure technology solutions that drive measurable business outcomes. We bridge the gap between complex software engineering, cutting-edge AI automation, and cloud security.
            </p>
          </Card>
          <Card className="p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Our Engineering Philosophy</h3>
            <p className="text-slate-600 leading-relaxed text-sm">
              We prioritize code quality, explicit architecture, security by default, and continuous testing over rapid shortcuts. Every solution we engineer is designed for long-term maintainability.
            </p>
          </Card>
        </div>

        {/* Core Pillars */}
        <div className="mb-20">
          <h2 className="text-2xl font-bold text-slate-900 mb-8">Core Expertise</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-slate-200 p-6 rounded-xl bg-slate-50">
              <h4 className="font-bold text-slate-900 text-lg mb-2">Software Engineering</h4>
              <p className="text-slate-600 text-sm">
                TypeScript, Next.js, React, Node.js, PostgreSQL, Prisma, REST/GraphQL APIs.
              </p>
            </div>
            <div className="border border-slate-200 p-6 rounded-xl bg-slate-50">
              <h4 className="font-bold text-slate-900 text-lg mb-2">AI & Automation</h4>
              <p className="text-slate-600 text-sm">
                LLM integration, Retrieval-Augmented Generation (RAG), vector databases, workflow automation.
              </p>
            </div>
            <div className="border border-slate-200 p-6 rounded-xl bg-slate-50">
              <h4 className="font-bold text-slate-900 text-lg mb-2">Cloud & Security</h4>
              <p className="text-slate-600 text-sm">
                Docker, Kubernetes, Infrastructure as Code, CI/CD pipelines, security reviews, rate limiting.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-slate-900 text-white p-10 rounded-2xl text-center">
          <h3 className="text-2xl font-bold mb-3">Ready to discuss your technical challenges?</h3>
          <p className="text-slate-300 text-sm mb-6 max-w-lg mx-auto">
            Get in touch with our engineering team to evaluate your project scope and architecture.
          </p>
          <ButtonLink href="/contact" variant="primary">Contact Engineering Team</ButtonLink>
        </div>
      </Container>
    </div>
  );
}
