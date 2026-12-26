import Link from "next/link";
import type { ReactElement, ReactNode } from "react";

import { logoutAction } from "@/features/admin/actions/authActions";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { Logo } from "@/components/brand/Logo";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Departments" },
  { href: "/admin/inventory", label: "Inventory" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/customers", label: "Customers" },
] as const;

interface AdminShellProps {
  children: ReactNode;
}

/** Admin chrome: navigation and sign-out. Pages render inside <main>. */
export function AdminShell({ children }: AdminShellProps): ReactElement {
  return (
    <div className="flex min-h-full flex-1 flex-col md:flex-row">
      <aside className="border-b border-line bg-surface md:w-60 md:shrink-0 md:border-r md:border-b-0">
        <div className="flex items-center justify-between gap-4 px-4 py-4 md:flex-col md:items-stretch md:px-5 md:py-6">
          <Link
            href="/admin"
            aria-label="hnexus admin dashboard"
            className="w-fit"
          >
            <Logo />
          </Link>
          <p className="hidden text-xs font-medium tracking-[0.18em] text-ember-deep uppercase md:block">
            Admin
          </p>
        </div>
        <nav
          aria-label="Admin"
          className="overflow-x-auto px-3 pb-3 md:px-3 md:pb-0"
        >
          <ul className="flex gap-1 md:flex-col">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-10 items-center whitespace-nowrap rounded-lg px-3 text-sm font-medium text-ink-soft hover:bg-paper hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden px-5 pt-8 md:block">
          <form action={logoutAction}>
            <button
              type="submit"
              className={`${buttonClasses("secondary")} w-full min-h-10 text-xs`}
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <main
          id="admin-main"
          className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
