# Database Design

Use PostgreSQL through Supabase. Implement the schema with ordered SQL migrations, not dashboard-only changes. Use UUID primary keys unless a well-justified alternative exists. All timestamps are `timestamptz` in UTC.

## 1. Core tables

### `profiles`
- `id uuid primary key references auth.users(id) on delete cascade`
- `full_name text`
- `phone text`
- `created_at`, `updated_at timestamptz`
Do not duplicate authentication secrets.

### `user_roles`
- `user_id uuid references auth.users(id) on delete cascade`
- `role text check (role in ('customer','admin'))`
- `created_at timestamptz`
- Primary key (`user_id`, `role`)
Only trusted server-side admin workflows may grant admin role.

### `categories`
- `id uuid primary key`
- `parent_id uuid references categories(id)`
- `name text not null`
- `slug text unique not null`
- `description text`
- `image_url text`
- `sort_order integer not null default 0`
- `is_active boolean not null default true`
- timestamps
Add indexes for active category ordering and parent lookup.

### `products`
- `id uuid primary key`
- `category_id uuid references categories(id)`
- `name text not null`
- `slug text unique not null`
- `brand text`
- `sku text unique`
- `short_description text`
- `description text`
- `status text check (status in ('draft','active','archived'))`
- `currency char(3) not null`
- `price_minor bigint not null check (price_minor >= 0)`
- `compare_at_price_minor bigint check (compare_at_price_minor is null or compare_at_price_minor >= 0)`
- `seo_title text`, `seo_description text`
- `is_featured boolean default false`
- `published_at timestamptz`
- timestamps
Add indexes for category/status, featured, published date, brand, and search. Ensure compare-at price rules are validated.

### `product_variants`
- `id uuid primary key`
- `product_id uuid not null references products(id) on delete cascade`
- `sku text unique`
- `name text`
- `options jsonb not null default '{}'`
- `price_minor bigint check (price_minor is null or price_minor >= 0)`
- `stock_quantity integer not null default 0 check (stock_quantity >= 0)`
- `is_active boolean not null default true`
- timestamps
Use `price_minor` as an override; null means inherit product price. Add product and SKU indexes.

### `product_images`
- `id uuid primary key`
- `product_id uuid not null references products(id) on delete cascade`
- `variant_id uuid references product_variants(id) on delete cascade`
- `storage_path text not null`
- `alt_text text not null`
- `sort_order integer not null default 0`
- `is_primary boolean not null default false`
- created_at
Store stable storage paths; generate public/signed URLs through trusted code as appropriate.

### `product_attributes`
- `id uuid primary key`
- `product_id uuid not null references products(id) on delete cascade`
- `attribute_key text not null`
- `attribute_value text not null`
- `display_order integer not null default 0`
Unique (`product_id`, `attribute_key`, `attribute_value`).

### `inventory_movements`
- `id uuid primary key`
- `variant_id uuid not null references product_variants(id)`
- `quantity_delta integer not null check (quantity_delta <> 0)`
- `reason text not null`
- `reference_type text`
- `reference_id uuid`
- `created_by uuid references auth.users(id)`
- `created_at timestamptz`
Treat movements as append-only audit records. Stock update and movement insert must be atomic.

### `carts`
- `id uuid primary key`
- `user_id uuid references auth.users(id) on delete cascade`
- `guest_token_hash text unique`
- `currency char(3) not null`
- timestamps
A guest token must be random, stored securely in an HTTP-only cookie where possible, and only its hash stored in DB if server persistence is used.

### `cart_items`
- `id uuid primary key`
- `cart_id uuid not null references carts(id) on delete cascade`
- `variant_id uuid not null references product_variants(id)`
- `quantity integer not null check (quantity between 1 and 20)`
- timestamps
Unique (`cart_id`, `variant_id`). Revalidate price and stock on every checkout.

### `addresses`
- `id uuid primary key`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `recipient_name text not null`
- `phone text not null`
- `address_line_1 text not null`
- `address_line_2 text`
- `city text not null`
- `region text`
- `postal_code text`
- `country_code char(2) not null`
- `is_default boolean not null default false`
- timestamps
Never expose addresses publicly.

### `orders`
- `id uuid primary key`
- `order_number text unique not null`
- `user_id uuid references auth.users(id)`
- `email text`
- `phone text not null`
- `currency char(3) not null`
- `subtotal_minor bigint not null`
- `discount_minor bigint not null default 0`
- `shipping_minor bigint not null default 0`
- `total_minor bigint not null`
- `payment_method text not null`
- `payment_status text check (payment_status in ('pending','authorized','paid','failed','refunded'))`
- `status text check (status in ('pending','confirmed','processing','shipped','delivered','cancelled','returned'))`
- `shipping_address_snapshot jsonb not null`
- `customer_note text`
- `idempotency_key text unique`
- timestamps
Store a snapshot so later product/address edits do not rewrite history.

### `order_items`
- `id uuid primary key`
- `order_id uuid not null references orders(id) on delete cascade`
- `product_id uuid references products(id) on delete set null`
- `variant_id uuid references product_variants(id) on delete set null`
- `product_name_snapshot text not null`
- `sku_snapshot text`
- `variant_snapshot jsonb`
- `unit_price_minor bigint not null`
- `quantity integer not null check (quantity > 0)`
- `line_total_minor bigint not null`

### `order_events`
- `id uuid primary key`
- `order_id uuid not null references orders(id) on delete cascade`
- `old_status text`
- `new_status text not null`
- `note text`
- `actor_id uuid references auth.users(id)`
- `created_at timestamptz`

### `coupons` (P1)
- `id uuid primary key`
- `code text unique not null`
- `discount_type text check (discount_type in ('fixed','percentage'))`
- `discount_value bigint not null check (discount_value > 0)`
- `minimum_subtotal_minor bigint`
- `starts_at`, `expires_at timestamptz`
- `usage_limit integer`
- `usage_count integer not null default 0`
- `is_active boolean not null default true`

### `wishlists` and `wishlist_items` (P1)
User-owned wishlist and unique product/variant entries.

### `site_content` (P1)
Admin-managed banners/sections with typed JSON schema and active date range. Validate JSON shape in application code.

## 2. Important constraints and indexes

- Unique slugs, SKUs, order number, coupon code, idempotency key.
- Check non-negative prices, discounts, quantities, and stock.
- Index foreign keys used in joins and filters.
- Composite indexes for common queries, e.g. products `(status, category_id, published_at desc)`.
- Add a GIN full-text index for normalized product search if using Postgres FTS.
- Add indexes for orders `(user_id, created_at desc)` and `(status, created_at desc)`.
- Add a partial index for active products if it improves query plans.
- Review query plans with realistic data before adding many indexes.

## 3. RLS policy intent

Enable RLS on all exposed tables.

- Public/anon: read active categories and active published products, variants, and product images only.
- Authenticated customer: read/update own profile; CRUD own addresses; access own cart; read own orders and order items through ownership.
- Customer cannot update order totals, payment status, order status, roles, inventory, product data, or coupon usage counters directly.
- Admin: explicit role check through a secure helper function/policy; admin mutations still pass server validation and audit logging.
- Inventory movement inserts should be server-controlled.
- Storage: public read only for published product media if using public bucket; uploads restricted to admin and validated server-side.

Test RLS using at least two separate users and an admin account. Never assume policies are correct because the UI hides records.

## 4. Transactional invariants

Checkout must be atomic:
1. Lock relevant variant rows or use a safe conditional update/RPC.
2. Verify active variant and current stock.
3. Recalculate unit prices, discount, shipping, and total from server records.
4. Decrement/reserve stock without allowing negative values.
5. Create order and immutable order items.
6. Write inventory movement and order event.
7. Commit once all steps succeed.

Use an idempotency key to prevent duplicate orders. Define how pending COD/bank-transfer orders affect stock reservation and when stock is released on cancellation/expiry.

## 5. Migration and seed rules

- Every schema change is a migration committed to source control.
- Include a seed script with sample categories and clearly fictional demo products.
- Never seed fake reviews, fake sales counts, or fake stock scarcity.
- Migrations must apply to a clean local database and be safe to deploy in documented order.
