# Admin Panel

The admin panel lives at `/admin`. It is for staff only.

## What it covers

| Area            | Path                   | What staff can do                                                                                                                     |
| --------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard       | `/admin`               | See active and draft products, low-stock items, pending orders                                                                        |
| Departments     | `/admin/categories`    | Create and edit departments, set display order, hide a department                                                                     |
| Products        | `/admin/products`      | Search, filter by status, create and edit products                                                                                    |
| Product details | `/admin/products/[id]` | Name, department, SKU, brand, price, compare-at price, status, featured flag, descriptions, search-engine text                        |
| Photos          | `/admin/products/[id]` | Upload JPEG/PNG/WebP up to 5 MB, set the main photo, delete photos, add screen-reader descriptions                                    |
| Variants        | `/admin/products/[id]` | Add variants with an option (for example colour = Black), optional price override and opening stock; put a variant on sale or hide it |
| Specifications  | `/admin/products/[id]` | Add or remove name/value pairs                                                                                                        |
| Inventory       | `/admin/inventory`     | Add or remove stock with a required reason; every change is recorded in the audit log; filter to low stock                            |
| Orders          | `/admin/orders`        | Filter by status, open an order, see items and totals, change status with a note                                                      |
| Customers       | `/admin/customers`     | See name, phone and join date for fulfilment (no email or login data)                                                                 |

## One-time setup

1. Apply the migrations in order: `0001` → `0005`, then `seed.sql` (local/staging only).
2. In the Supabase dashboard, create a user under **Authentication → Users**.
3. In the SQL Editor, grant that user the admin role (replace the UUID with the user's id):

   ```sql
   insert into public.user_roles (user_id, role)
   values ('00000000-0000-0000-0000-000000000000', 'admin');
   ```

   This is the only way to create the first admin. Later admins can be added the same way.

4. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Never add the service-role key to the Next.js app.
5. Run `npm run dev` and open `http://localhost:3000/admin`.

## How access is protected

- `src/proxy.ts` redirects anonymous visitors to `/admin/login` and refreshes the session.
- `requireAdminSession()` checks the signed-in user and the admin role on every admin page. Non-admins get a 404, so the area is not revealed.
- Every server action checks the role again, validates input with Zod, and returns safe messages.
- The database re-checks the role inside each admin function (`is_admin()`, `require_admin()`) and row-level security applies to every table.
- Uploaded files are checked by their bytes (JPEG, PNG or WebP magic numbers), size-limited, given random names, and stored in a public bucket that only admins can write to.
- Stock changes (`adjust_inventory`) and order status changes (`set_order_status`) run in a single transaction and write an audit row.

## Known limits

- **Login rate limiting:** Supabase Auth's own limits apply. The app does not add its own limiter yet (planned with Upstash).
- **Two-factor sign-in:** not enabled. Recommended before launch.
- **Not in this panel yet:** coupons, banners, store settings, and admin audit views beyond orders and stock.
- **Variant deletion:** not offered. A variant with stock history cannot be deleted, so hide it instead.
- **Storefront:** shoppers do not see products yet. Product pages arrive in Milestone 3. Uploaded photos are stored and ready for that.
- **Verification:** the SQL was tested against PGlite with a stub of Supabase's auth and storage schemas. The app was tested with a placeholder Supabase URL (the gate and login page). Signing in against a real project should be checked once it is configured.
