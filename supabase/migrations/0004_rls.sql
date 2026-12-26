-- 0004_rls.sql
-- Row Level Security for every table exposed through the Supabase API.
-- RLS is defence in depth: the server still checks roles and ownership before
-- any mutation. Privileged writes (orders, stock, roles) go through the server
-- with the service role, which bypasses RLS by design.

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.product_attributes enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;

-- Start from no privileges; grant only what each policy needs below.
revoke all on all tables in schema public from anon, authenticated;

-- Profiles: a user reads and edits only their own profile, and only the
-- editable columns. Role-like and system columns are never granted.
grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

create policy "profiles_select_own_or_admin"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_admin((select auth.uid())));

create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Roles: readable by their owner and admins. Assigned only by the service role.
grant select on public.user_roles to authenticated;

create policy "user_roles_select_own_or_admin"
  on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin((select auth.uid())));

-- Catalogue: anyone may read published, active content. Admins manage it.
grant select on public.categories to anon, authenticated;
grant select on public.products to anon, authenticated;
grant select on public.product_variants to anon, authenticated;
grant select on public.product_images to anon, authenticated;
grant select on public.product_attributes to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant insert, update, delete on public.products to authenticated;
grant insert, update, delete on public.product_variants to authenticated;
grant insert, update, delete on public.product_images to authenticated;
grant insert, update, delete on public.product_attributes to authenticated;

create policy "categories_public_read_active"
  on public.categories for select to anon, authenticated
  using (is_active);

create policy "categories_admin_all"
  on public.categories for all to authenticated
  using (public.is_admin((select auth.uid())))
  with check (public.is_admin((select auth.uid())));

create policy "products_public_read_published"
  on public.products for select to anon, authenticated
  using (status = 'active' and published_at <= now());

create policy "products_admin_all"
  on public.products for all to authenticated
  using (public.is_admin((select auth.uid())))
  with check (public.is_admin((select auth.uid())));

create policy "product_variants_public_read_active"
  on public.product_variants for select to anon, authenticated
  using (
    is_active
    and exists (
      select 1 from public.products p
      where p.id = product_variants.product_id
        and p.status = 'active'
        and p.published_at <= now()
    )
  );

create policy "product_variants_admin_all"
  on public.product_variants for all to authenticated
  using (public.is_admin((select auth.uid())))
  with check (public.is_admin((select auth.uid())));

create policy "product_images_public_read_active"
  on public.product_images for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id
        and p.status = 'active'
        and p.published_at <= now()
    )
  );

create policy "product_images_admin_all"
  on public.product_images for all to authenticated
  using (public.is_admin((select auth.uid())))
  with check (public.is_admin((select auth.uid())));

create policy "product_attributes_public_read_active"
  on public.product_attributes for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_attributes.product_id
        and p.status = 'active'
        and p.published_at <= now()
    )
  );

create policy "product_attributes_admin_all"
  on public.product_attributes for all to authenticated
  using (public.is_admin((select auth.uid())))
  with check (public.is_admin((select auth.uid())));

-- Inventory: admins read the audit log. Movements are written by the server only.
grant select on public.inventory_movements to authenticated;

create policy "inventory_movements_admin_select"
  on public.inventory_movements for select to authenticated
  using (public.is_admin((select auth.uid())));

-- Carts: a signed-in user manages only their own cart. Guest carts are handled
-- by the server through a hashed token and never exposed through the API.
grant select, insert, update, delete on public.carts to authenticated;
grant select, insert, update, delete on public.cart_items to authenticated;

create policy "carts_owner_all"
  on public.carts for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "cart_items_owner_all"
  on public.cart_items for all to authenticated
  using (
    exists (
      select 1 from public.carts c
      where c.id = cart_items.cart_id
        and c.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.carts c
      where c.id = cart_items.cart_id
        and c.user_id = (select auth.uid())
    )
  );

-- Addresses: owner only. Never public.
grant select, insert, update, delete on public.addresses to authenticated;

create policy "addresses_owner_all"
  on public.addresses for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Orders: customers read their own orders; admins read all. Orders are created,
-- and status and payment state changed, only by the server. Customers cannot
-- write these tables through the API.
grant select on public.orders to authenticated;
grant select on public.order_items to authenticated;
grant select on public.order_events to authenticated;

create policy "orders_select_owner_or_admin"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin((select auth.uid())));

create policy "order_items_select_owner_or_admin"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (o.user_id = (select auth.uid()) or public.is_admin((select auth.uid())))
    )
  );

create policy "order_events_select_owner_or_admin"
  on public.order_events for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_events.order_id
        and (o.user_id = (select auth.uid()) or public.is_admin((select auth.uid())))
    )
  );

