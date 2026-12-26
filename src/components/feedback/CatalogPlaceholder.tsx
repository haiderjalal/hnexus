import Link from "next/link";
import type { ReactElement } from "react";

import { DEPARTMENTS } from "@/constants/departments";

interface CatalogPlaceholderProps {
  title: string;
}

/**
 * Honest empty state shown until the product catalogue is published. It
 * states the situation plainly and links only to pages that exist.
 */
export function CatalogPlaceholder({
  title,
}: CatalogPlaceholderProps): ReactElement {
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl tracking-tight">{title}</h1>
      <p className="mt-4 text-lg text-ink-soft">
        The catalogue is being prepared. Products will appear here as soon as
        they are published.
      </p>
      <ul className="mt-10 flex flex-wrap justify-center gap-3 text-sm font-medium">
        {DEPARTMENTS.map((department) => (
          <li key={department.slug}>
            <Link
              href={`/category/${department.slug}`}
              className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 hover:border-ink"
            >
              {department.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
