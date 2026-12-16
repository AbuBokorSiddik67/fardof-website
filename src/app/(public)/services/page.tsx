import { Suspense } from "react";
import { connection } from "next/server";

import {
  Badge,
  ButtonLink,
  Card,
  Container,
  SectionHeading,
} from "@/components/ui";
import { EmptyState } from "@/components/public/EmptyState";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { buildPageMetadata } from "@/lib/seo";
import { listPublicServices } from "@/modules/services/application/public-service-queries";

export const metadata = buildPageMetadata({
  title: "Services",
  description:
    "Software engineering, AI automation, and cloud security services delivered with production-grade engineering practices.",
  path: "/services",
});

function ServiceListSkeleton() {
  return (
    <LoadingRegion label="Loading services…">
      <div className="space-y-8">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="rounded-xl border border-slate-200 bg-white p-8"
          >
            <Skeleton className="mb-4 h-5 w-32 rounded bg-slate-100" />
            <Skeleton className="mb-3 h-7 w-2/3 rounded bg-slate-100" />
            <Skeleton className="mb-2 h-4 w-full rounded bg-slate-100" />
            <Skeleton className="h-4 w-5/6 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

async function ServiceList() {
  await connection();
  const services = await listPublicServices();

  if (services.length === 0) {
    return (
      <div className="results-fade-in">
        <EmptyState
          title="No services are published yet"
          description="Our service pages are being prepared. Please get in touch and we will be glad to discuss how we can help."
          actionLabel="Contact us"
          actionHref="/contact"
        />
      </div>
    );
  }

  return (
    <div className="results-fade-in space-y-10">
      {services.map((service) => (
        <div key={service.id} id={service.slug} className="scroll-mt-24">
          <Card hoverEffect className="p-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
              <div className="flex-1">
                <Badge variant="brand" className="mb-3">
                  Service
                </Badge>
                <h2 className="mb-3 text-2xl font-bold text-slate-900">
                  {service.title}
                </h2>
                <p className="mb-6 text-base leading-relaxed text-slate-600">
                  {service.summary}
                </p>
              </div>

              <div className="flex min-w-[160px] flex-col gap-3 sm:flex-row md:flex-col">
                <ButtonLink
                  href={`/services/${service.slug}`}
                  variant="primary"
                  className="w-full"
                >
                  Service Details
                </ButtonLink>
                <ButtonLink href="/contact" variant="outline" className="w-full">
                  Inquire Now
                </ButtonLink>
              </div>
            </div>
          </Card>
        </div>
      ))}
    </div>
  );
}

export default function ServicesPage() {
  return (
    <div className="py-16 md:py-24">
      <Container>
        <div className="mb-16 max-w-3xl">
          <SectionHeading
            as="h1"
            badge="Services"
            title="Comprehensive Technology Services"
            subtitle="From initial architectural planning to production deployment, we provide end-to-end technical capabilities."
          />
        </div>

        <Suspense fallback={<ServiceListSkeleton />}>
          <ServiceList />
        </Suspense>
      </Container>
    </div>
  );
}
