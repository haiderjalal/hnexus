-- 0002_catalog.sql
-- Categories, products, variants, media, and specification attributes.
-- Money is stored as integer minor units (paisa for PKR) in bigint columns.
-- Never use floating point for money.

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories (id) on delete restrict,
  name text not null check (char_length(name) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text check (description is null or char_length(description) <= 2000),
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (parent_id is distinct from id)
);

create index categories_parent_id_idx on public.categories (parent_id);
create index categories_active_sort_idx on public.categories (is_active, sort_order);

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete restrict,
  name text not null check (char_length(name) between 1 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  brand text check (brand is null or char_length(brand) <= 120),
  sku text unique check (sku is null or char_length(sku) between 1 and 64),
  short_description text check (short_description is null or char_length(short_description) <= 300),
  description text check (description is null or char_length(description) <= 10000),
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  currency char(3) not null default 'PKR' check (currency ~ '^[A-Z]{3}$'),
  price_minor bigint not null check (price_minor >= 0),
  compare_at_price_minor bigint check (compare_at_price_minor is null or compare_at_price_minor >= 0),
  seo_title text check (seo_title is null or char_length(seo_title) <= 70),
  seo_description text check (seo_description is null or char_length(seo_description) <= 160),
  is_featured boolean not null default false,
  published_at timestamptz,
  -- Full-text search over the fields shoppers type: name, brand, SKU, summaries.
  search_vector tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(brand, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(sku, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(short_description, '')), 'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A compare-at price is only shown when it is higher than the sale price.
  check (compare_at_price_minor is null or compare_at_price_minor > price_minor),
  -- Active products must have a publish date so listings can sort by it.
  check (status <> 'active' or published_at is not null)
);

create index products_category_status_published_idx
  on public.products (category_id, status, published_at desc);
create index products_featured_idx
  on public.products (is_featured, published_at desc)
  where status = 'active';
create index products_brand_idx on public.products (brand);
create index products_search_idx on public.products using gin (search_vector);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text unique check (sku is null or char_length(sku) between 1 and 64),
  name text check (name is null or char_length(name) <= 120),
  -- Option values such as {"color": "Graphite", "capacity": "1 L"}.
  options jsonb not null default '{}'::jsonb check (jsonb_typeof(options) = 'object'),
  -- Null means "inherit the product price".
  price_minor bigint check (price_minor is null or price_minor >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index product_variants_product_idx on public.product_variants (product_id);

create trigger product_variants_set_updated_at
  before update on public.product_variants
  for each row execute function public.set_updated_at();

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  variant_id uuid references public.product_variants (id) on delete cascade,
  -- Path inside Supabase Storage. Public URLs are built in trusted code.
  storage_path text not null check (char_length(storage_path) between 1 and 500),
  alt_text text not null check (char_length(alt_text) between 1 and 250),
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create index product_images_product_sort_idx on public.product_images (product_id, sort_order);
-- At most one primary image per product.
create unique index product_images_one_primary_idx
  on public.product_images (product_id)
  where is_primary;

create table public.product_attributes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  attribute_key text not null check (char_length(attribute_key) between 1 and 80),
  attribute_value text not null check (char_length(attribute_value) between 1 and 500),
  display_order integer not null default 0,
  unique (product_id, attribute_key, attribute_value)
);

create index product_attributes_product_idx on public.product_attributes (product_id, display_order);
