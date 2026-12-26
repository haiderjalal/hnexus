# Architecture

## 1. Guiding principles

- Modular monolith first; do not split into microservices for the MVP.
- Server Components by default; client code only for interactivity.
- Server is authoritative for identity, prices, discounts, stock, shipping, and orders.
- Keep external providers behind interfaces so they can be replaced.
- Keep business logic testable and independent from UI components.

## 2. High-level system

```text
Browser
  |
  v
Next.js App Router
  |-- Server-rendered storefront pages
  |-- Client interaction islands (filters, gallery, cart controls)
  |-- Route handlers / server actions
  |      |-- Authentication + authorization
  |      |-- Zod validation
  |      |-- Rate limiting
  |      |-- Domain services
  |      |-- Provider adapters
  |
  +--> Supabase Auth
  +--> Supabase PostgreSQL (RLS, constraints, indexes)
  +--> Supabase Storage (product media)
  +--> Redis (optional distributed rate limits/cache)
  +--> Payment provider adapter (optional)
  +--> Shipping provider adapter (optional)
  +--> Email provider adapter (optional)
```

## 3. Suggested source structure

```text
src/
  app/
    (store)/
      page.tsx
      shop/page.tsx
      category/[slug]/page.tsx
      product/[slug]/page.tsx
      search/page.tsx
      cart/page.tsx
      checkout/page.tsx
      checkout/success/page.tsx
    (auth)/
      login/page.tsx
      register/page.tsx
      forgot-password/page.tsx
    account/
      page.tsx
      orders/page.tsx
      orders/[id]/page.tsx
    admin/
      layout.tsx
      page.tsx
      products/
      categories/
      inventory/
      orders/
      customers/
    api/
      search/route.ts
      checkout/route.ts
      webhooks/[provider]/route.ts
  components/
    layout/
    navigation/
    product/
    catalog/
    cart/
    checkout/
    forms/
    ui/
  features/
    catalog/
    cart/
    checkout/
    account/
    admin/
  lib/
    auth/
    db/
    validation/
    rate-limit/
    security/
    seo/
    observability/
  services/
    catalog.service.ts
    cart.service.ts
    checkout.service.ts
    order.service.ts
    inventory.service.ts
  providers/
    payment/
    shipping/
    email/
  types/
  styles/
supabase/
  migrations/
  seed.sql
tests/
  unit/
  integration/
  e2e/
docs/
```

Adapt this to the actual repository; do not force a restructure if a clean convention already exists.

## 4. Request lifecycle

For every mutation:
1. Receive request.
2. Authenticate session where required.
3. Check role and resource ownership.
4. Apply rate limit where appropriate.
5. Parse and validate input with Zod.
6. Execute domain service with server-side values.
7. Use a database transaction/RPC for multi-row invariants.
8. Return a minimal typed response.
9. Log a safe event with correlation/request ID.

For public reads, validate query parameters, limit page size, select only required columns, and cache only data safe to share publicly.

## 5. Domain boundaries

- Catalog: products, variants, categories, media, specifications.
- Inventory: stock levels, adjustments, reservations.
- Cart: cart and cart items; guest cart reconciliation.
- Checkout: addresses, shipping quote, pricing calculation, idempotency.
- Orders: immutable snapshots, status transitions, audit history.
- Identity: user profile, roles, addresses.
- Promotions: coupons, eligibility, usage limits.
- Content: banners and editorial sections.
- Integrations: payment, shipping, email, analytics.

## 6. Data access

- Use Supabase server client with user session for user-scoped access.
- Use service-role client only in trusted server-only modules when required; never import it into client components.
- RLS is defense in depth, not a replacement for server-side business authorization.
- Prefer explicit repository/service functions over ad hoc queries spread across components.
- Keep database types generated from schema where practical.

## 7. Caching strategy

- Public category/product data: use Next.js cache/revalidation with explicit invalidation after admin changes.
- Search: short-lived cache only if query normalization and privacy implications are understood.
- Cart, account, addresses, checkout, orders: private/no shared caching.
- Do not cache authorization decisions across users.
- Avoid caching inventory in a way that can promise unavailable stock; revalidate at checkout.

## 8. Error handling

Use typed domain errors such as `VALIDATION_ERROR`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `OUT_OF_STOCK`, `PRICE_CHANGED`, `RATE_LIMITED`, and `CONFLICT`. Map them to safe user messages. Never expose stack traces, SQL details, provider secrets, or raw internal errors to clients.
