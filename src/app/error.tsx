"use client";

import type { ReactElement } from "react";

import { buttonClasses } from "@/components/ui/ButtonLink";

interface ErrorPageProps {
  reset: () => void;
}

/**
 * Route-level error boundary. Shows a friendly message and retry action only;
 * it never renders raw error details.
 */
export default function ErrorPage({ reset }: ErrorPageProps): ReactElement {
  return (
    <section
      role="alert"
      className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6"
    >
      <h1 className="font-display text-4xl tracking-tight">
        Something went wrong.
      </h1>
      <p className="mt-4 text-lg text-ink-soft">
        We couldn&apos;t load this page. Please try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className={`mt-10 ${buttonClasses()}`}
      >
        Try again
      </button>
    </section>
  );
}
