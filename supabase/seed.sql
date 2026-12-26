-- seed.sql
-- DEMO SAMPLE DATA ONLY. Products, SKUs, prices, and stock here are invented for
-- local development and staging. Do not run in production, and do not present
-- any of this data to customers as real merchandise.
--
-- Safe to re-run: every insert uses fixed IDs and ON CONFLICT DO NOTHING.

-- Departments
insert into public.categories (id, name, slug, description, sort_order, is_active) values
  ('10000000-0000-4000-8000-000000000001', 'Electronics', 'electronics', 'Sample department description.', 1, true),
  ('10000000-0000-4000-8000-000000000002', 'Home Décor', 'home-decor', 'Sample department description.', 2, true),
  ('10000000-0000-4000-8000-000000000003', 'Kitchen Accessories', 'kitchen-accessories', 'Sample department description.', 3, true)
on conflict (id) do nothing;

-- Products (prices in paisa: 100 paisa = 1 PKR)
insert into public.products (
  id, category_id, name, slug, brand, sku, short_description, description,
  status, currency, price_minor, compare_at_price_minor, is_featured, published_at
) values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001',
   'Demo Wireless Speaker', 'demo-wireless-speaker', 'Sample Brand', 'DEMO-ELEC-001',
   'Sample product for development.', 'Sample product for development. Not a real listing.',
   'active', 'PKR', 1500000, null, true, '2026-01-01T00:00:00Z'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001',
   'Demo USB-C Charger', 'demo-usb-c-charger', 'Sample Brand', 'DEMO-ELEC-002',
   'Sample product for development.', 'Sample product for development. Not a real listing.',
   'active', 'PKR', 350000, 420000, false, '2026-01-01T00:00:00Z'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000002',
   'Demo Ceramic Vase', 'demo-ceramic-vase', 'Sample Brand', 'DEMO-DECOR-001',
   'Sample product for development.', 'Sample product for development. Not a real listing.',
   'active', 'PKR', 280000, null, true, '2026-01-01T00:00:00Z'),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000002',
   'Demo Linen Cushion', 'demo-linen-cushion', 'Sample Brand', 'DEMO-DECOR-002',
   'Sample product for development.', 'Sample product for development. Not a real listing.',
   'active', 'PKR', 120000, null, false, '2026-01-01T00:00:00Z'),
  ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000003',
   'Demo Chef Knife', 'demo-chef-knife', 'Sample Brand', 'DEMO-KITCH-001',
   'Sample product for development.', 'Sample product for development. Not a real listing.',
   'active', 'PKR', 490000, null, false, '2026-01-01T00:00:00Z'),
  ('20000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000003',
   'Demo Measuring Set', 'demo-measuring-set', 'Sample Brand', 'DEMO-KITCH-002',
   'Sample product for development.', 'Sample product for development. Not a real listing.',
   'draft', 'PKR', 95000, null, false, null)
on conflict (id) do nothing;

-- Specification attributes
insert into public.product_attributes (product_id, attribute_key, attribute_value, display_order) values
  ('20000000-0000-4000-8000-000000000001', 'Note', 'Sample specification', 1),
  ('20000000-0000-4000-8000-000000000002', 'Note', 'Sample specification', 1),
  ('20000000-0000-4000-8000-000000000003', 'Note', 'Sample specification', 1),
  ('20000000-0000-4000-8000-000000000004', 'Note', 'Sample specification', 1),
  ('20000000-0000-4000-8000-000000000005', 'Note', 'Sample specification', 1),
  ('20000000-0000-4000-8000-000000000006', 'Note', 'Sample specification', 1)
on conflict (product_id, attribute_key, attribute_value) do nothing;

-- Variants and starting stock
insert into public.product_variants (id, product_id, sku, name, options, price_minor, stock_quantity, is_active) values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'DEMO-ELEC-001-BLK', 'Black', '{"color": "Black"}', null, 12, true),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'DEMO-ELEC-001-WHT', 'White', '{"color": "White"}', null, 0, true),
  ('30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000002', 'DEMO-ELEC-002', 'Standard', '{"size": "Standard"}', null, 40, true),
  ('30000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000003', 'DEMO-DECOR-001', 'Standard', '{"size": "Standard"}', null, 8, true),
  ('30000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000004', 'DEMO-DECOR-002', 'Standard', '{"size": "Standard"}', null, 25, true),
  ('30000000-0000-4000-8000-000000000006', '20000000-0000-4000-8000-000000000005', 'DEMO-KITCH-001', 'Standard', '{"size": "Standard"}', null, 15, true)
on conflict (id) do nothing;

-- Record the opening stock as an audit movement, but only when it has not been
-- recorded yet, so re-running this seed does not double-count.
insert into public.inventory_movements (variant_id, quantity_delta, reason, reference_type)
select v.id, v.stock_quantity, 'Demo seed opening stock', 'seed'
from public.product_variants v
where v.id in (
  '30000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000002',
  '30000000-0000-4000-8000-000000000003',
  '30000000-0000-4000-8000-000000000004',
  '30000000-0000-4000-8000-000000000005',
  '30000000-0000-4000-8000-000000000006'
)
  and v.stock_quantity > 0
  and not exists (
    select 1 from public.inventory_movements m
    where m.variant_id = v.id and m.reference_type = 'seed'
  );
