import { Menu } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { Logo } from "@/components/brand/Logo";
import { DEPARTMENTS } from "@/constants/departments";

const NAV_LINKS = [
  { href: "/shop", label: "Shop all" },
  ...DEPARTMENTS.map((department) => ({
    href: `/category/${department.slug}`,
    label: department.name,
  })),
] as const;

/**
 * Site header. Navigation is server-rendered; the mobile menu uses a native
 * disclosure element, so it is keyboard operable without client JavaScript.
 */
export function SiteHeader(): ReactElement {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="hnexus home" className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-7 text-sm font-medium">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded-sm py-2 text-ink-soft transition-colors hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <details className="group relative md:hidden">
          <summary className="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-full border border-line bg-surface [&::-webkit-details-marker]:hidden">
            <Menu aria-hidden="true" className="size-5" />
            <span className="sr-only">Menu</span>
          </summary>
          <nav
            aria-label="Mobile"
            className="absolute right-0 mt-3 w-64 rounded-xl border border-line bg-surface p-2 shadow-lg"
          >
            <ul className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-paper"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </details>
      </div>
    </header>
  );
}
