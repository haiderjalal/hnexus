import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";

import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import { getDashboardStats } from "@/features/admin/data/dashboardRepository";

export const metadata: Metadata = { title: "Dashboard" };

export default async function AdminDashboardPage(): Promise<ReactElement> {
  const { supabase } = await requireAdminSession();
  const stats = await getDashboardStats(supabase);

  const cards = [
    {
      label: "Active products",
      value: stats.activeProducts,
      href: "/admin/products?status=active",
    },
    {
      label: "Draft products",
      value: stats.draftProducts,
      href: "/admin/products?status=draft",
    },
    {
      label: "Low-stock variants",
      value: stats.lowStockVariants,
      href: "/admin/inventory?low=1",
    },
    {
      label: "Orders awaiting confirmation",
      value: stats.pendingOrders,
      href: "/admin/orders?status=pending",
    },
    {
      label: "Orders in the last 30 days",
      value: stats.ordersLast30Days,
      href: "/admin/orders",
    },
  ];

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        description="What needs attention today."
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <li key={card.label}>
            <Link
              href={card.href}
              className="block rounded-xl border border-line bg-surface p-5 hover:border-ink"
            >
              <p className="text-sm text-ink-soft">{card.label}</p>
              <p className="mt-2 font-display text-4xl tracking-tight">
                {card.value}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
