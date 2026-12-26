import type { SupabaseClient } from "@supabase/supabase-js";

import { LOW_STOCK_THRESHOLD } from "@/features/admin/data/inventoryRepository";

export interface DashboardStats {
  activeProducts: number;
  draftProducts: number;
  lowStockVariants: number;
  pendingOrders: number;
  ordersLast30Days: number;
}

/** Counts only; no personal data is loaded for the dashboard. */
export async function getDashboardStats(
  supabase: SupabaseClient,
): Promise<DashboardStats> {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const [active, draft, lowStock, pending, recent] = await Promise.all([
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase
      .from("product_variants")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true)
      .lte("stock_quantity", LOW_STOCK_THRESHOLD),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .gte("created_at", since),
  ]);

  for (const result of [active, draft, lowStock, pending, recent]) {
    if (result.error)
      throw new Error(`getDashboardStats: ${result.error.message}`);
  }

  return {
    activeProducts: active.count ?? 0,
    draftProducts: draft.count ?? 0,
    lowStockVariants: lowStock.count ?? 0,
    pendingOrders: pending.count ?? 0,
    ordersLast30Days: recent.count ?? 0,
  };
}
