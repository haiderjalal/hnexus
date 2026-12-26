# Implementation Roadmap and Task Checklist

Work in this order. Keep this file updated as tasks are completed. Do not skip quality gates.

## Milestone 0 — Repository audit and foundation
- [ ] Inspect repository and report stack, package manager, scripts, current architecture, and existing functionality.
- [ ] Identify reusable components and existing integrations.
- [ ] Check environment variable names without printing secret values.
- [ ] Create `IMPLEMENTATION_PLAN.md`.
- [ ] Confirm strict TypeScript, lint, typecheck, test, and build scripts.
- [ ] Establish formatting/lint conventions and error handling.
- [ ] Create `.env.example`.
- [ ] Add baseline security headers and request ID strategy.
- [ ] Add README setup instructions.

**Exit criteria:** clean baseline build; no secrets committed; implementation plan agreed.

## Milestone 1 — Database and identity
- [ ] Create Supabase local/staging setup instructions.
- [ ] Write migrations for profiles, roles, categories, products, variants, images, attributes.
- [ ] Add inventory movement, carts, addresses, orders, order items, order events.
- [ ] Add constraints, indexes, triggers where justified.
- [ ] Enable RLS and write policies.
- [ ] Add seed data clearly marked as demo.
- [ ] Generate TypeScript database types.
- [ ] Implement server-side auth/session helpers.
- [ ] Implement role and ownership authorization helpers.
- [ ] Test RLS with anon, two customers, and admin.

**Exit criteria:** migrations work on a clean database; RLS tests pass.

## Milestone 2 — Design system and shell
- [ ] Define colors, typography, spacing, radii, breakpoints, motion tokens.
- [ ] Build accessible header, mega menu, mobile drawer, footer.
- [ ] Build buttons, inputs, badges, price display, skeletons, empty/error states.
- [ ] Build responsive product card and category card.
- [ ] Add reduced-motion behavior and keyboard checks.
- [ ] Validate no horizontal overflow at 320px.

**Exit criteria:** responsive shell and reusable UI primitives are stable.

## Milestone 3 — Catalog and discovery
- [ ] Implement category and product repository/services.
- [ ] Build home page sections from real catalog data.
- [ ] Build shop and category listing pages.
- [ ] Implement filters and sort with URL state.
- [ ] Implement pagination/cursor loading.
- [ ] Implement search endpoint with validation and rate limiting.
- [ ] Implement 250–350 ms client debounce and stale-response handling.
- [ ] Build product detail, gallery, variants, specifications.
- [ ] Add metadata, canonical URLs, sitemap, robots, product structured data.
- [ ] Add catalog tests and Playwright discovery flow.

**Exit criteria:** shoppers can discover and inspect products; no fake catalog claims.

## Milestone 4 — Cart and checkout
- [ ] Implement guest cart.
- [ ] Implement authenticated cart and guest merge policy.
- [ ] Implement cart validation and server-side totals.
- [ ] Implement address/contact forms and shipping calculation interface.
- [ ] Implement checkout idempotency.
- [ ] Implement transactional stock validation/reservation.
- [ ] Implement COD/manual transfer provider adapter if selected.
- [ ] Add online payment adapter only when credentials and webhook configuration exist.
- [ ] Implement verified success page and order confirmation.
- [ ] Test tampered price, quantity, stock, duplicate submit, and concurrent checkout.

**Exit criteria:** no client-trusted pricing; duplicate orders and overselling are prevented.

## Milestone 5 — Accounts and orders
- [ ] Registration, login, logout, password reset.
- [ ] Account profile and addresses.
- [ ] Order list and order detail.
- [ ] Ownership checks on every request.
- [ ] Order status history visible where appropriate.
- [ ] Test cross-user access denial.

**Exit criteria:** account and order flows are secure and functional.

## Milestone 6 — Admin
- [ ] Admin layout and server authorization.
- [ ] Product CRUD, variants, images, attributes.
- [ ] Category CRUD and ordering.
- [ ] Inventory adjustment with audit trail.
- [ ] Order list/detail and validated status transitions.
- [ ] Basic dashboard.
- [ ] Coupon/content management if included in MVP.
- [ ] Test non-admin denial and admin audit records.

**Exit criteria:** staff can operate catalog and orders without direct database editing.

## Milestone 7 — Hardening and launch
- [ ] Apply rate limits to all sensitive endpoints.
- [ ] Verify headers, CSP, CORS, CSRF/origin controls.
- [ ] Validate upload constraints.
- [ ] Review RLS and secrets exposure.
- [ ] Add monitoring and safe structured logging.
- [ ] Run lint, typecheck, unit, integration, E2E, and production build.
- [ ] Run Lighthouse on home, category, product, and checkout.
- [ ] Test throttled mobile network and responsive breakpoints.
- [ ] Verify metadata, sitemap, robots, social previews.
- [ ] Document deployment, migrations, backups, rollback, and provider setup.
- [ ] Perform final manual QA and fix all P0 issues.

**Exit criteria:** documented release checklist passes; no critical security or checkout defects.

## Milestone 8 — Post-launch improvements
- [ ] Wishlist sync
- [ ] Coupons/promotions
- [ ] Reviews with moderation
- [ ] Product comparison
- [ ] Delivery and payment integrations
- [ ] Analytics and conversion reporting
- [ ] Email lifecycle flows
- [ ] Search relevance improvements
