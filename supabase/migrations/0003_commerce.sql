-- 0003_commerce.sql
-- Inventory audit log, carts, addresses, orders, and order history.
-- Order rows are snapshots: later product or address edits never rewrite them.

-- Append-only stock audit log. Stock is changed only through the server, and
-- every change writes a movement in the same transaction.
create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants (id) on delete restrict,
  quantity_delta integer not null check (quantity_delta <> 0),
  reason text not null check (char_length(reason) between 1 and 200),
  reference_type text check (reference_type is null or char_length(reference_type) <= 40),
  reference_id uuid,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index inventory_movements_variant_created_idx
  on public.inventory_movements (variant_id, created_at desc);

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  -- SHA-256 hash of a random guest token. The raw token lives only in an
  -- HTTP-only cookie.
  guest_token_hash text unique check (guest_token_hash is null or char_length(guest_token_hash) = 64),
  currency char(3) not null default 'PKR' check (currency ~ '^[A-Z]{3}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (user_id is not null or guest_token_hash is not null)
);

-- One cart per signed-in user.
create unique index carts_user_id_idx on public.carts (user_id) where user_id is not null;

create trigger carts_set_updated_at
  before update on public.carts
  for each row execute function public.set_updated_at();

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts (id) on delete cascade,
  variant_id uuid not null references public.product_variants (id) on delete cascade,
  quantity integer not null check (quantity between 1 and 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cart_id, variant_id)
);

create trigger cart_items_set_updated_at
  before update on public.cart_items
  for each row execute function public.set_updated_at();

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  recipient_name text not null check (char_length(recipient_name) between 1 and 120),
  phone text not null check (char_length(phone) between 6 and 20),
  address_line_1 text not null check (char_length(address_line_1) between 1 and 200),
  address_line_2 text check (address_line_2 is null or char_length(address_line_2) <= 200),
  city text not null check (char_length(city) between 1 and 120),
  region text check (region is null or char_length(region) <= 120),
  postal_code text check (postal_code is null or char_length(postal_code) <= 20),
  country_code char(2) not null default 'PK' check (country_code ~ '^[A-Z]{2}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index addresses_user_idx on public.addresses (user_id);
-- At most one default address per user.
create unique index addresses_one_default_idx
  on public.addresses (user_id)
  where is_default;

create trigger addresses_set_updated_at
  before update on public.addresses
  for each row execute function public.set_updated_at();

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique check (char_length(order_number) between 4 and 40),
  -- Null for guest checkout.
  user_id uuid references auth.users (id) on delete set null,
  email text check (email is null or char_length(email) <= 254),
  phone text not null check (char_length(phone) between 6 and 20),
  currency char(3) not null check (currency ~ '^[A-Z]{3}$'),
  subtotal_minor bigint not null check (subtotal_minor >= 0),
  discount_minor bigint not null default 0 check (discount_minor >= 0),
  shipping_minor bigint not null default 0 check (shipping_minor >= 0),
  total_minor bigint not null check (total_minor >= 0),
  payment_method text not null check (payment_method in ('cod', 'bank_transfer')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'authorized', 'paid', 'failed', 'refunded')),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned')),
  shipping_address_snapshot jsonb not null check (jsonb_typeof(shipping_address_snapshot) = 'object'),
  customer_note text check (customer_note is null or char_length(customer_note) <= 1000),
  -- Client-supplied key that makes order creation safe to retry.
  idempotency_key text unique check (idempotency_key is null or char_length(idempotency_key) between 16 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (total_minor = subtotal_minor - discount_minor + shipping_minor)
);

create index orders_user_created_idx on public.orders (user_id, created_at desc);
create index orders_status_created_idx on public.orders (status, created_at desc);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  -- References are kept for reporting, but the snapshot columns are what the
  -- customer and staff see.
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.product_variants (id) on delete set null,
  product_name_snapshot text not null check (char_length(product_name_snapshot) between 1 and 200),
  sku_snapshot text check (sku_snapshot is null or char_length(sku_snapshot) <= 64),
  variant_snapshot jsonb check (variant_snapshot is null or jsonb_typeof(variant_snapshot) = 'object'),
  unit_price_minor bigint not null check (unit_price_minor >= 0),
  quantity integer not null check (quantity between 1 and 20),
  line_total_minor bigint not null check (line_total_minor >= 0),
  check (line_total_minor = unit_price_minor * quantity)
);

create index order_items_order_idx on public.order_items (order_id);

-- Status history. Written only by the server, which validates each transition.
create table public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  old_status text,
  new_status text not null,
  note text check (note is null or char_length(note) <= 500),
  actor_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index order_events_order_created_idx on public.order_events (order_id, created_at);

-- Enforces append-only behaviour on audit tables. Triggers apply to every role,
-- including the service role; changing this requires a reviewed migration.
create or replace function public.reject_audit_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'Audit table % is append-only', tg_table_name
    using errcode = 'insufficient_privilege';
end;
$$;

create trigger inventory_movements_append_only
  before update or delete on public.inventory_movements
  for each row execute function public.reject_audit_mutation();

create trigger order_events_append_only
  before update or delete on public.order_events
  for each row execute function public.reject_audit_mutation();
