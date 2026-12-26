import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  AttributeRow,
  ImageRow,
  ProductListRow,
  ProductRow,
  VariantRow,
} from "@/features/admin/data/types";

export const PRODUCTS_PAGE_SIZE = 25;

export interface ProductListFilters {
  query: string;
  status: "draft" | "active" | "archived" | undefined;
  page: number;
}

export interface ProductListResult {
  rows: ProductListRow[];
  total: number;
}

const PRODUCT_LIST_COLUMNS =
  "id, name, slug, sku, brand, status, price_minor, is_featured, updated_at, categories(name)";

const PRODUCT_COLUMNS =
  "id, category_id, name, slug, brand, sku, short_description, description, status, price_minor, compare_at_price_minor, is_featured, seo_title, seo_description, published_at";

export function sanitizeSearchTerm(value: string): string {
  return value
    .replace(/[^\p{L}\p{N} .-]/gu, "")
    .trim()
    .slice(0, 100);
}

export async function listProducts(
  supabase: SupabaseClient,
  filters: ProductListFilters,
): Promise<ProductListResult> {
  const from = filters.page * PRODUCTS_PAGE_SIZE;
  let request = supabase
    .from("products")
    .select(PRODUCT_LIST_COLUMNS, { count: "exact" })
    .order("updated_at", { ascending: false })
    .range(from, from + PRODUCTS_PAGE_SIZE - 1);

  if (filters.status) {
    request = request.eq("status", filters.status);
  }
  const term = sanitizeSearchTerm(filters.query);
  if (term) {
    // Only safe characters reach the PostgREST filter string, so user input
    // cannot add extra filter clauses.
    request = request.or(
      `name.ilike.%${term}%,sku.ilike.%${term}%,brand.ilike.%${term}%`,
    );
  }

  const { data, error, count } = await request;
  if (error) throw new Error(`listProducts: ${error.message}`);
  return { rows: (data ?? []) as ProductListRow[], total: count ?? 0 };
}

export async function getProductById(
  supabase: SupabaseClient,
  id: string,
): Promise<ProductRow | null> {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`getProductById: ${error.message}`);
  return (data as ProductRow | null) ?? null;
}

export interface ProductWrite {
  category_id: string;
  name: string;
  slug: string;
  brand: string | null;
  sku: string | null;
  short_description: string | null;
  description: string | null;
  status: "draft" | "active" | "archived";
  price_minor: number;
  compare_at_price_minor: number | null;
  is_featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string | null;
}

export async function insertProduct(
  supabase: SupabaseClient,
  values: ProductWrite,
): Promise<string> {
  const { data, error } = await supabase
    .from("products")
    .insert(values)
    .select("id")
    .single();

  if (error) throw error;
  return (data as { id: string }).id;
}

export async function updateProduct(
  supabase: SupabaseClient,
  id: string,
  values: ProductWrite,
): Promise<void> {
  const { error } = await supabase.from("products").update(values).eq("id", id);
  if (error) throw error;
}

export async function listVariants(
  supabase: SupabaseClient,
  productId: string,
): Promise<VariantRow[]> {
  const { data, error } = await supabase
    .from("product_variants")
    .select(
      "id, product_id, sku, name, options, price_minor, stock_quantity, is_active",
    )
    .eq("product_id", productId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(`listVariants: ${error.message}`);
  return (data ?? []) as VariantRow[];
}

export async function listImages(
  supabase: SupabaseClient,
  productId: string,
): Promise<ImageRow[]> {
  const { data, error } = await supabase
    .from("product_images")
    .select("id, product_id, storage_path, alt_text, sort_order, is_primary")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true });

  if (error) throw new Error(`listImages: ${error.message}`);
  return (data ?? []) as ImageRow[];
}

export async function listAttributes(
  supabase: SupabaseClient,
  productId: string,
): Promise<AttributeRow[]> {
  const { data, error } = await supabase
    .from("product_attributes")
    .select("id, attribute_key, attribute_value, display_order")
    .eq("product_id", productId)
    .order("display_order", { ascending: true });

  if (error) throw new Error(`listAttributes: ${error.message}`);
  return (data ?? []) as AttributeRow[];
}
