/** Row shapes for the admin queries. Each query selects only these columns. */

export interface CategoryRow {
  id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface ProductListRow {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  brand: string | null;
  status: "draft" | "active" | "archived";
  price_minor: number;
  is_featured: boolean;
  updated_at: string;
  categories: { name: string }[] | null;
}

export interface ProductRow {
  id: string;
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

export interface VariantRow {
  id: string;
  product_id: string;
  sku: string | null;
  name: string | null;
  options: Record<string, string>;
  price_minor: number | null;
  stock_quantity: number;
  is_active: boolean;
}

export interface ImageRow {
  id: string;
  product_id: string;
  storage_path: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
}

export interface AttributeRow {
  id: string;
  attribute_key: string;
  attribute_value: string;
  display_order: number;
}

export interface InventoryRow {
  id: string;
  sku: string | null;
  name: string | null;
  stock_quantity: number;
  is_active: boolean;
  products: { id: string; name: string }[] | null;
}

export interface OrderListRow {
  id: string;
  order_number: string;
  phone: string;
  total_minor: number;
  currency: string;
  status: string;
  payment_method: string;
  payment_status: string;
  created_at: string;
}

export interface OrderItemRow {
  id: string;
  product_name_snapshot: string;
  sku_snapshot: string | null;
  variant_snapshot: Record<string, string> | null;
  unit_price_minor: number;
  quantity: number;
  line_total_minor: number;
}

export interface OrderEventRow {
  id: string;
  old_status: string | null;
  new_status: string;
  note: string | null;
  created_at: string;
}

export interface OrderDetailRow extends OrderListRow {
  email: string | null;
  subtotal_minor: number;
  discount_minor: number;
  shipping_minor: number;
  shipping_address_snapshot: Record<string, string>;
  customer_note: string | null;
  order_items: OrderItemRow[];
  order_events: OrderEventRow[];
}

export interface ProfileRow {
  id: string;
  full_name: string | null;
  phone: string | null;
  created_at: string;
}
