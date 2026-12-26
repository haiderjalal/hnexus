import type { SupabaseClient } from "@supabase/supabase-js";

import type { CategoryRow } from "@/features/admin/data/types";

const CATEGORY_COLUMNS =
  "id, parent_id, name, slug, description, sort_order, is_active";

export async function listCategories(
  supabase: SupabaseClient,
): Promise<CategoryRow[]> {
  const { data, error } = await supabase
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw new Error(`listCategories: ${error.message}`);
  return (data ?? []) as CategoryRow[];
}

export async function getCategoryById(
  supabase: SupabaseClient,
  id: string,
): Promise<CategoryRow | null> {
  const { data, error } = await supabase
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`getCategoryById: ${error.message}`);
  return (data as CategoryRow | null) ?? null;
}

export interface CategoryWrite {
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
}

export async function insertCategory(
  supabase: SupabaseClient,
  values: CategoryWrite,
): Promise<string> {
  const { data, error } = await supabase
    .from("categories")
    .insert(values)
    .select("id")
    .single();

  if (error) throw error;
  return (data as { id: string }).id;
}

export async function updateCategory(
  supabase: SupabaseClient,
  id: string,
  values: CategoryWrite,
): Promise<void> {
  const { error } = await supabase
    .from("categories")
    .update(values)
    .eq("id", id);
  if (error) throw error;
}
