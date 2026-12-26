import type { Metadata } from "next";
import type { ReactElement } from "react";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound(): ReactElement {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <section className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
          <p className="text-sm font-medium tracking-[0.18em] text-ember-deep uppercase">
            Error 404
          </p>
          <h1 className="mt-4 font-display text-4xl tracking-tight">
            We couldn&apos;t find that page.
          </h1>
          <p className="mt-4 text-lg text-ink-soft">
            The link may be out of date, or the page may have moved.
          </p>
          <div className="mt-10 flex justify-center gap-3">
            <ButtonLink href="/">Back to home</ButtonLink>
            <ButtonLink href="/shop" variant="secondary">
              Shop all
            </ButtonLink>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
