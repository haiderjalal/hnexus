import type { Metadata } from "next";
import type { ReactElement } from "react";
import Link from "next/link";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import {
  listInventory,
  LOW_STOCK_THRESHOLD,
} from "@/features/admin/data/inventoryRepository";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { InventoryAdjustForm } from "@/features/admin/components/InventoryAdjustForm";
import { StatusBadge } from "@/features/admin/components/StatusBadge";
import { firstParam } from "@/features/admin/lib/searchParams";
import { buttonClasses } from "@/components/ui/ButtonLink";

export const metadata: Metadata = { title: "Inventory" };

interface InventoryPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function InventoryPage({
  searchParams,
}: InventoryPageProps): Promise<ReactElement> {
  const { supabase } = await requireAdminSession();
  const params = await searchParams;
  const lowStockOnly = firstParam(params.low) === "1";
  const rows = await listInventory(supabase, { lowStockOnly });

  return (
    <>
      <AdminPageHeader
        title="Inventory"
        description={`Every stock change is recorded with a reason. Items at ${LOW_STOCK_THRESHOLD} or fewer are flagged as low stock.`}
        actions={
          <Link
            href={lowStockOnly ? "/admin/inventory" : "/admin/inventory?low=1"}
            className={buttonClasses("secondary")}
          >
            {lowStockOnly ? "Show all" : "Show low stock only"}
          </Link>
        }
      />
      {rows.length === 0 ? (
        <p className="text-ink-soft">
          {lowStockOnly
            ? "Nothing is low on stock."
            : "No variants yet. Add them from a product page."}
        </p>
      ) : (
        <ul className="grid gap-4">
          {rows.map((row) => (
            <li
              key={row.id}
              className="rounded-xl border border-line bg-surface p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-medium">
                    {row.products?.[0]?.name ?? "Product"}
                    {row.name ? (
                      <span className="text-ink-soft"> · {row.name}</span>
                    ) : null}
                  </p>
                  <p className="text-sm text-ink-soft">SKU {row.sku ?? "—"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-display text-2xl">
                    {row.stock_quantity}
                    <span className="ml-1 text-sm font-sans text-ink-soft">
                      in stock
                    </span>
                  </p>
                  {row.stock_quantity <= LOW_STOCK_THRESHOLD ? (
                    <StatusBadge status="draft" label="Low stock" />
                  ) : null}
                  {!row.is_active ? (
                    <StatusBadge status="archived" label="Hidden" />
                  ) : null}
                </div>
              </div>
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-medium text-ember-deep">
                  Adjust stock
                </summary>
                <div className="mt-4 max-w-md">
                  <InventoryAdjustForm variantId={row.id} />
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
