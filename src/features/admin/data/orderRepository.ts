import type { SupabaseClient } from "@supabase/supabase-js";

import type { OrderDetailRow, OrderListRow } from "@/features/admin/data/types";
import type { OrderStatus } from "@/features/admin/lib/orderStatus";

export const ORDERS_PAGE_SIZE = 25;

const ORDER_LIST_COLUMNS =
  "id, order_number, phone, total_minor, currency, status, payment_method, payment_status, created_at";

export async function listOrders(
  supabase: SupabaseClient,
  filters: { status: OrderStatus | undefined; page: number },
): Promise<{ rows: OrderListRow[]; total: number }> {
  const from = filters.page * ORDERS_PAGE_SIZE;
  let request = supabase
    .from("orders")
    .select(ORDER_LIST_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + ORDERS_PAGE_SIZE - 1);

  if (filters.status) {
    request = request.eq("status", filters.status);
  }

  const { data, error, count } = await request;
  if (error) throw new Error(`listOrders: ${error.message}`);
  return { rows: (data ?? []) as OrderListRow[], total: count ?? 0 };
}

export async function getOrderDetail(
  supabase: SupabaseClient,
  id: string,
): Promise<OrderDetailRow | null> {
  const { data, error } = await supabase
    .from("orders")
    .select(
      `${ORDER_LIST_COLUMNS}, email, subtotal_minor, discount_minor, shipping_minor,
       shipping_address_snapshot, customer_note,
       order_items(id, product_name_snapshot, sku_snapshot, variant_snapshot, unit_price_minor, quantity, line_total_minor),
       order_events(id, old_status, new_status, note, created_at)`,
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`getOrderDetail: ${error.message}`);
  return (data as OrderDetailRow | null) ?? null;
}

/** Status changes go through set_order_status(), which validates the transition. */
export async function setOrderStatus(
  supabase: SupabaseClient,
  input: { orderId: string; status: OrderStatus; note: string | null },
): Promise<void> {
  const { error } = await supabase.rpc("set_order_status", {
    p_order_id: input.orderId,
    p_new_status: input.status,
    p_note: input.note,
  });

  if (error) throw error;
}
