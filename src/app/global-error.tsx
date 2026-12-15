"use client";

import "./globals.css";

import { Container } from "@/components/ui";
import { ErrorState } from "@/components/ui/ErrorState";

interface GlobalErrorProps {
  error: unknown;
  retry: () => void;
}

/**
 * Last-resort error boundary for failures in the root layout or document.
 * Next.js replaces the root layout with this component, so it defines its own
 * html/body document and imports the global stylesheet explicitly.
 */
export default function GlobalError({ error, retry }: GlobalErrorProps) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-white text-slate-900">
        <title>Something went wrong</title>
        <main className="flex min-h-screen items-center py-16 md:py-24">
          <Container className="w-full">
            <ErrorState
              error={error}
              retry={retry}
              title="The site could not load"
              description="A server-side problem prevented this page from rendering. Try again, or return to the homepage. If the problem continues, contact us directly."
            />
          </Container>
        </main>
      </body>
    </html>
  );
}
