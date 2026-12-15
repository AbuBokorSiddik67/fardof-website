"use client";

import { Container } from "@/components/ui";
import { ErrorState } from "@/components/ui/ErrorState";

interface ErrorPageProps {
  error: unknown;
  retry: () => void;
}

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  return (
    <div className="py-20 md:py-28">
      <Container>
        <ErrorState error={error} retry={retry} />
      </Container>
    </div>
  );
}
