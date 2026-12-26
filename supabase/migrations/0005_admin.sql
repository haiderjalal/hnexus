-- 0005_admin.sql
-- Admin panel support: product image storage, atomic stock adjustments, and
-- validated order status changes. Every admin function re-checks the admin role
-- on the server side; the UI check is never the only control.

-- Admin-only helper: returns the caller's id or raises an error.
create or replace function public.require_admin()
returns uuid
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null or not public.is_admin(uid) then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  return uid;
end;
$$;

revoke all on function public.require_admin() from public, anon;
grant execute on function public.require_admin() to authenticated;

-- Product media bucket. Public read by URL (file names are random UUID paths).
-- Only admins may upload, replace, or delete. Size and type limits are enforced
-- by Storage as a second layer behind the application's own checks.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-media',
  'product-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- No anonymous SELECT policy on storage.objects: the public bucket serves files
-- by direct URL without listing, so listing stays restricted to admins.
create policy "product_media_admin_select"
  on storage.objects for select to authenticated
  using (bucket_id = 'product-media' and public.is_admin((select auth.uid())));

create policy "product_media_admin_insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-media' and public.is_admin((select auth.uid())));

create policy "product_media_admin_update"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-media' and public.is_admin((select auth.uid())))
  with check (bucket_id = 'product-media' and public.is_admin((select auth.uid())));

create policy "product_media_admin_delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-media' and public.is_admin((select auth.uid())));

-- Manual stock adjustments: change stock and append an audit movement in one
-- transaction. Runs as the caller, so RLS also applies.
grant insert on public.inventory_movements to authenticated;

create policy "inventory_movements_admin_insert"
  on public.inventory_movements for insert to authenticated
  with check (public.is_admin((select auth.uid())));

create or replace function public.adjust_inventory(
  p_variant_id uuid,
  p_delta integer,
  p_reason text
)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := public.require_admin();
  new_stock integer;
begin
  if p_delta = 0 then
    raise exception 'Adjustment must not be zero' using errcode = '22023';
  end if;

  update public.product_variants
  set stock_quantity = stock_quantity + p_delta
  where id = p_variant_id
    and stock_quantity + p_delta >= 0
  returning stock_quantity into new_stock;

  if new_stock is null then
    raise exception 'Stock would go below zero, or the variant does not exist'
      using errcode = '22023';
  end if;

  insert into public.inventory_movements (
    variant_id, quantity_delta, reason, reference_type, created_by
  )
  values (p_variant_id, p_delta, p_reason, 'manual', uid);

  return new_stock;
end;
$$;

revoke all on function public.adjust_inventory(uuid, integer, text) from public, anon;
grant execute on function public.adjust_inventory(uuid, integer, text) to authenticated;

-- Order status changes. Only the transitions listed here are allowed, and each
-- change writes an order_events row in the same transaction.
create or replace function public.set_order_status(
  p_order_id uuid,
  p_new_status text,
  p_note text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := public.require_admin();
  old_status text;
  allowed_next text[];
begin
  select o.status into old_status
  from public.orders o
  where o.id = p_order_id
  for update;

  if old_status is null then
    raise exception 'Order not found' using errcode = 'P0002';
  end if;

  allowed_next := case old_status
    when 'pending' then array['confirmed', 'cancelled']
    when 'confirmed' then array['processing', 'cancelled']
    when 'processing' then array['shipped', 'cancelled']
    when 'shipped' then array['delivered', 'returned']
    when 'delivered' then array['returned']
    else array[]::text[]
  end;

  if not (p_new_status = any (allowed_next)) then
    raise exception 'Cannot change order status from % to %', old_status, p_new_status
      using errcode = '22023';
  end if;

  update public.orders set status = p_new_status where id = p_order_id;

  insert into public.order_events (order_id, old_status, new_status, note, actor_id)
  values (p_order_id, old_status, p_new_status, p_note, uid);

  return p_new_status;
end;
$$;

revoke all on function public.set_order_status(uuid, text, text) from public, anon;
grant execute on function public.set_order_status(uuid, text, text) to authenticated;
