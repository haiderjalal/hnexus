import type { SupabaseClient } from "@supabase/supabase-js";

import type { InventoryRow } from "@/features/admin/data/types";

export const LOW_STOCK_THRESHOLD = 5;

export async function listInventory(
  supabase: SupabaseClient,
  options: { lowStockOnly: boolean },
): Promise<InventoryRow[]> {
  let request = supabase
    .from("product_variants")
    .select("id, sku, name, stock_quantity, is_active, products(id, name)")
    .order("stock_quantity", { ascending: true })
    .limit(200);

  if (options.lowStockOnly) {
    request = request.lte("stock_quantity", LOW_STOCK_THRESHOLD);
  }

  const { data, error } = await request;
  if (error) throw new Error(`listInventory: ${error.message}`);
  return (data ?? []) as InventoryRow[];
}

/**
 * Stock changes go through the adjust_inventory() function, which updates the
 * stock and writes the audit movement in one transaction.
 */
export async function adjustStock(
  supabase: SupabaseClient,
  input: { variantId: string; delta: number; reason: string },
): Promise<number> {
  const { data, error } = await supabase.rpc("adjust_inventory", {
    p_variant_id: input.variantId,
    p_delta: input.delta,
    p_reason: input.reason,
  });

  if (error) throw error;
  return Number(data);
}
