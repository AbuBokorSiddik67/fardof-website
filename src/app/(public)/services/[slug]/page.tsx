import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Badge, ButtonLink, Card, Container } from "@/components/ui";
import { ProseText } from "@/components/public/ProseText";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { buildPageMetadata } from "@/lib/seo";
import { getPublicServiceBySlug } from "@/modules/services/application/public-service-queries";

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

function ServiceDetailSkeleton() {
  return (
    <LoadingRegion label="Loading service details…" className="max-w-3xl">
      <Skeleton className="mb-6 h-4 w-32 rounded bg-slate-100" />
      <Skeleton className="mb-4 h-6 w-24 rounded bg-slate-100" />
      <Skeleton className="mb-4 h-10 w-3/4 rounded bg-slate-100" />
      <Skeleton className="mb-2 h-4 w-full rounded bg-slate-100" />
      <Skeleton className="h-4 w-5/6 rounded bg-slate-100" />
    </LoadingRegion>
  );
}

async function ServiceDetail({ params }: ServiceDetailPageProps) {
  await connection();
  const { slug } = await params;
  const service = await getPublicServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  return (
    <>
      <div className="max-w-3xl">
        <Link
          href="/services"
          className="mb-6 inline-block text-sm font-semibold text-brand transition-colors duration-[var(--motion-fast)] ease-[var(--ease-standard)] hover:text-brand-hover focus-visible:text-brand-hover active:text-brand-dark"
        >
          &larr; Back to Services
        </Link>
        <div className="mb-4">
          <Badge variant="brand">Service</Badge>
        </div>
        <h1 className="mb-6 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          {service.title}
        </h1>
        <p className="mb-8 text-lg leading-relaxed text-slate-600">
          {service.summary}
        </p>
      </div>

      <Card className="mb-12 max-w-4xl p-8">
        <h2 className="mb-4 text-xl font-bold text-slate-900">
          How we approach this service
        </h2>
        <ProseText text={service.description} className="text-sm text-slate-700" />
      </Card>

      <div className="flex flex-col items-center justify-between gap-6 rounded-xl border border-slate-200 bg-slate-50 p-8 sm:flex-row">
        <div>
          <h2 className="mb-1 text-xl font-bold text-slate-900">
            Interested in this service?
          </h2>
          <p className="text-sm text-slate-600">
            Contact our technical lead to discuss scope, timeline, and
            requirements.
          </p>
        </div>
        <ButtonLink href="/contact" variant="primary">
          Start Service Inquiry
        </ButtonLink>
      </div>
    </>
  );
}

export async function generateMetadata({ params }: ServiceDetailPageProps) {
  await connection();
  const { slug } = await params;

  const service = await getPublicServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  return buildPageMetadata({
    title: service.seoTitle ?? service.title,
    description: service.seoDescription ?? service.summary,
    path: `/services/${service.slug}`,
  });
}

export default function ServiceDetailPage({ params }: ServiceDetailPageProps) {
  return (
    <div className="py-16 md:py-24">
      <Container>
        <Suspense fallback={<ServiceDetailSkeleton />}>
          <ServiceDetail params={params} />
        </Suspense>
      </Container>
    </div>
  );
}
