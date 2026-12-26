import type { SupabaseClient } from "@supabase/supabase-js";

import type { ProfileRow } from "@/features/admin/data/types";

export const CUSTOMERS_PAGE_SIZE = 50;

/**
 * Customer list for staff. It shows contact name and phone for fulfilment but
 * never email, addresses, or authentication data.
 */
export async function listCustomers(
  supabase: SupabaseClient,
  page: number,
): Promise<ProfileRow[]> {
  const from = page * CUSTOMERS_PAGE_SIZE;
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, created_at")
    .order("created_at", { ascending: false })
    .range(from, from + CUSTOMERS_PAGE_SIZE - 1);

  if (error) throw new Error(`listCustomers: ${error.message}`);
  return (data ?? []) as ProfileRow[];
}
