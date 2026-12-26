import Link from "next/link";
import type { ReactElement } from "react";

import { Logo } from "@/components/brand/Logo";
import { DEPARTMENTS } from "@/constants/departments";
import { STORE_NAME } from "@/constants/store";

export function SiteFooter(): ReactElement {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1fr_auto] lg:px-8">
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="max-w-sm text-sm text-ink-soft">
            {STORE_NAME} brings electronics, home décor and kitchen accessories
            together in one considered collection.
          </p>
        </div>

        <nav aria-label="Departments" className="grid gap-3 text-sm">
          <p className="font-medium">Departments</p>
          <ul className="grid gap-2 text-ink-soft">
            {DEPARTMENTS.map((department) => (
              <li key={department.slug}>
                <Link
                  href={`/category/${department.slug}`}
                  className="rounded-sm hover:text-ink"
                >
                  {department.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/shop" className="rounded-sm hover:text-ink">
                Shop all
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
