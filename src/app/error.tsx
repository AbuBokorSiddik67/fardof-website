"use client";

import { Container } from "@/components/ui";
import { ErrorState } from "@/components/ui/ErrorState";

interface RootErrorProps {
  error: unknown;
  retry: () => void;
}

/**
 * Error boundary for the root app segment. It keeps the root document and
 * global styles intact while replacing the failed page with a recoverable
 * fallback, so admin or public route failures do not blank the whole site.
 */
export default function RootError({ error, retry }: RootErrorProps) {
  return (
    <main className="flex min-h-[70vh] items-center py-16 md:py-24">
      <Container className="w-full">
        <ErrorState error={error} retry={retry} />
      </Container>
    </main>
  );
}
