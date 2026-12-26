import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";

import { ButtonLink } from "@/components/ui/ButtonLink";
import { DEPARTMENTS, type DepartmentTone } from "@/constants/departments";

export const metadata: Metadata = {
  title: "Electronics, Home Décor & Kitchen Accessories",
  description:
    "Browse hnexus departments: electronics, home décor and kitchen accessories.",
  alternates: { canonical: "/" },
};

/*
 * Placeholder tiles stand in for department photography. Replace each tile
 * with a next/image asset from the catalogue when media is available.
 */
const TILE_TONE_CLASSES: Record<DepartmentTone, string> = {
  slate: "bg-slate",
  clay: "bg-clay",
  sage: "bg-sage",
};

export default function HomePage(): ReactElement {
  return (
    <>
      <section
        aria-labelledby="hero-heading"
        className="mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-24"
      >
        <p className="text-sm font-medium tracking-[0.18em] text-ember-deep uppercase">
          Electronics · Home Décor · Kitchen
        </p>
        <h1
          id="hero-heading"
          className="mt-5 max-w-4xl font-display text-5xl leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl"
        >
          Three departments. One considered collection.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-ink-soft">
          Browse electronics, home décor and kitchen accessories, each on its
          own or all together.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/shop">Shop all</ButtonLink>
          <ButtonLink href="/category/electronics" variant="secondary">
            Start with electronics
          </ButtonLink>
        </div>
      </section>

      <section
        aria-labelledby="departments-heading"
        className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8"
      >
        <h2
          id="departments-heading"
          className="font-display text-3xl tracking-tight"
        >
          Shop by department
        </h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {DEPARTMENTS.map((department) => (
            <li key={department.slug}>
              <Link
                href={`/category/${department.slug}`}
                className="group block h-full rounded-xl border border-line bg-surface p-3 transition-colors duration-200 hover:border-ink"
              >
                <div
                  aria-hidden="true"
                  className={`aspect-[4/3] rounded-lg ${TILE_TONE_CLASSES[department.tone]}`}
                />
                <div className="px-2 pt-5 pb-3">
                  <h3 className="font-display text-2xl tracking-tight">
                    {department.name}
                  </h3>
                  <p className="mt-2 text-ink-soft">{department.description}</p>
                  <span className="mt-5 inline-flex text-sm font-medium text-ember-deep group-hover:underline">
                    Explore {department.name}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
