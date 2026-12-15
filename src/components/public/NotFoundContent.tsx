import { ButtonLink, Container } from "@/components/ui";

export function NotFoundContent() {
  return (
    <div className="py-20 md:py-28">
      <Container>
        <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-slate-50 p-10 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand">
            404
          </p>
          <h1 className="mb-3 text-2xl font-bold text-slate-900 sm:text-3xl">
            Page not found
          </h1>
          <p className="mb-8 text-sm text-slate-600">
            The page you are looking for may have moved, or the content is not
            published.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/" variant="primary">
              Return home
            </ButtonLink>
            <ButtonLink href="/portfolio" variant="outline">
              View portfolio
            </ButtonLink>
          </div>
        </div>
      </Container>
    </div>
  );
}
