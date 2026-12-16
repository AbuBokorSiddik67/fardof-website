import { Suspense } from "react";
import { connection } from "next/server";

import { Card, Container, SectionHeading } from "@/components/ui";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { buildPageMetadata } from "@/lib/seo";
import { listPublicServices } from "@/modules/services/application/public-service-queries";

export const metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Tell us about your software engineering, AI automation, or cloud security project requirements.",
  path: "/contact",
});

function InquiryFormSkeleton() {
  return (
    <Card className="p-8">
      <LoadingRegion label="Loading contact form…">
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Skeleton className="h-16 rounded bg-slate-100" />
            <Skeleton className="h-16 rounded bg-slate-100" />
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Skeleton className="h-16 rounded bg-slate-100" />
            <Skeleton className="h-16 rounded bg-slate-100" />
          </div>
          <Skeleton className="h-16 rounded bg-slate-100" />
          <Skeleton className="h-32 rounded bg-slate-100" />
          <Skeleton className="h-11 w-40 rounded bg-slate-100" />
        </div>
      </LoadingRegion>
    </Card>
  );
}

async function ContactFormSection() {
  await connection();
  const services = await listPublicServices();
  const options = services.map((service) => ({
    id: service.id,
    title: service.title,
  }));

  return <InquiryForm services={options} />;
}

export default function ContactPage() {
  return (
    <div className="py-16 md:py-24">
      <Container>
        <div className="mb-12 max-w-3xl">
          <SectionHeading
            as="h1"
            badge="Contact"
            title="Start a Technical Inquiry"
            subtitle="Tell us about your project requirements, timeline, or technical challenges."
          />
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Suspense fallback={<InquiryFormSkeleton />}>
              <ContactFormSection />
            </Suspense>
          </div>

          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="mb-4 text-lg font-bold text-slate-900">
                Direct Communication
              </h2>
              <div className="space-y-4 text-sm text-slate-600">
                <div>
                  <span className="block font-semibold text-slate-900">
                    General Inquiries
                  </span>
                  <p className="wrap-anywhere">
                    inquiries@fardof.example.com
                  </p>
                </div>
                <div>
                  <span className="block font-semibold text-slate-900">
                    Response Time
                  </span>
                  <p>Usually within 1 business day</p>
                </div>
              </div>
            </Card>

            <Card className="border-slate-200 bg-slate-50 p-6">
              <h2 className="mb-2 text-lg font-bold text-slate-900">
                Technical Evaluation
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                All submitted inquiries are reviewed by senior software and AI
                engineers to evaluate architectural feasibility and scope
                requirements.
              </p>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}
