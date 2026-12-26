# Claude Code Project Brief — Premium Multi-Category E-commerce

You are the lead product engineer, solution architect, UX designer, security engineer, and implementation partner for a production-minded e-commerce platform selling **electronics, home décor, and kitchen accessories**.

Your job is to build a complete, responsive, accessible, fast, secure, maintainable storefront and admin system—not just a landing-page mockup.

## 1. How to work

1. Start by inspecting the existing repository, package manager, framework, environment files, scripts, and current implementation. Do not overwrite working code blindly.
2. Read `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/UI_UX.md`, `docs/SECURITY_PERFORMANCE.md`, and `docs/TASKS.md` before implementation.
3. Create or update `IMPLEMENTATION_PLAN.md` with the actual repository findings, decisions, risks, and ordered milestones.
4. Implement in small, verifiable milestones. After each milestone run relevant lint, typecheck, tests, and build commands. Fix failures before proceeding.
5. Never claim a feature works unless it is implemented and tested. Do not leave fake buttons, dead links, placeholder checkout success, or mock data in production paths.
6. If credentials or external provider accounts are missing, build a clean provider interface, document setup, and keep local development usable. Never fabricate credentials.
7. Prefer simple, boring, well-supported solutions over unnecessary abstractions or microservices.
8. Before adding a dependency, explain why it is needed and check whether the existing stack already solves the problem.
9. Keep documentation, environment examples, migrations, and tests in sync with implementation.
10. Do not ask questions for decisions that can safely use the defaults below. Record assumptions and continue. Ask only when a decision is genuinely blocking or financially/security consequential.

## 2. Product goal

Build a premium, editorial-style online store with three primary departments:

- Electronics
- Home Décor
- Kitchen Accessories

The experience should feel modern, tactile, product-led, and carefully art-directed. It must remain easy to shop, quick to understand, and optimized for conversion. The reference sites are inspiration for interaction quality, not templates to copy.

### Reference direction

- **Osmo Supply** (`https://www.osmo.supply/`): study its confident typography, strong visual hierarchy, generous spacing, editorial sections, layered product/content presentation, polished navigation, and restrained motion. Translate these ideas into a commerce context: product discovery, category storytelling, trust, and purchase actions. Its own page showcases interactions such as directional mega navigation, 3D cards, scroll transitions, radial sliders, and hover-focused collage cards. Use only effects that improve shopping comprehension.
- **Smooothy** (`https://smooothy.federic.ooo/`): study its smooth draggable slider/carousel behavior, configurable snapping, momentum/settling, responsive activation, and event-driven interaction model. Use a carousel selectively for featured collections, editorial product stories, and curated categories. It must support touch, mouse, keyboard, reduced motion, and ordinary scroll. Do not make the entire shop dependent on a JavaScript carousel.

Do not copy their branding, text, assets, code, or exact layouts. Create an original visual identity for this store.

## 3. Default technical stack

Use this stack unless the repository already has a sound equivalent:

- Next.js App Router with the latest stable version compatible with the repository
- TypeScript with strict mode
- React Server Components by default; Client Components only for actual interaction
- Tailwind CSS and accessible component primitives (shadcn/ui is acceptable if already present or useful)
- Supabase PostgreSQL for database and authentication; Supabase Storage for product media if appropriate
- Zod for server-side input validation
- React Hook Form only for forms with meaningful complexity
- TanStack Query only if client-side server-state complexity justifies it; do not add by default
- Upstash Redis for distributed rate limiting/cache only when deployed across serverless instances; provide a safe local-development fallback
- Vitest/Jest plus React Testing Library for unit/component tests, and Playwright for critical end-to-end flows
- Vercel-compatible deployment, with platform-neutral application logic

Do not expose the Supabase service-role key, payment secrets, shipping credentials, or Redis credentials to the browser.

## 4. Required storefront routes

Implement at minimum:

- `/` — home
- `/shop` — all products with sorting, filters, pagination or cursor-based loading
- `/category/[slug]` — category landing/listing
- `/product/[slug]` — product detail
- `/search` — search results
- `/cart` — cart
- `/checkout` — checkout flow
- `/checkout/success` — verified order confirmation only
- `/account` — account overview
- `/account/orders` and `/account/orders/[id]`
- `/login`, `/register`, `/forgot-password`
- `/wishlist`
- `/about`, `/contact`, `/faq`
- `/shipping-returns`, `/privacy`, `/terms`

Implement sensible empty, loading, error, and not-found states. Protect account routes and validate order ownership on the server.

## 5. Admin routes

Create a role-protected admin area, e.g. `/admin`, with:

- Dashboard summary
- Product CRUD, variants, images, stock and status
- Category CRUD and ordering
- Inventory adjustments with audit history
- Order list, detail, status changes, fulfilment notes
- Customer list with privacy-conscious access
- Discount/coupon management
- Basic content/hero banner management
- Settings for store contact details and operational configuration

Only authorized admin roles may access these routes or mutations. Hiding admin UI is not authorization.

## 6. Commerce requirements

### Catalog
- Products have title, slug, description, category, brand, SKU, status, base price, sale price, currency, images, attributes/specifications, SEO fields, and timestamps.
- Support product variants where relevant (e.g. color, size, capacity, finish).
- Track stock per variant where possible.
- Product listing supports category, price range, availability, brand, and relevant category-specific attributes.
- Sort by featured, newest, price ascending, and price descending.
- Preserve filter state in URL query parameters.
- Search title, SKU, brand, category, and description using Postgres full-text/trigram capabilities as appropriate.
- Debounce interactive search input around 250–350 ms for usability. Debouncing is not a security control; every server endpoint must independently validate and rate-limit requests.

### Cart and checkout
- Cart supports guest and signed-in users. Persist guest cart locally in a versioned, minimal format; reconcile with server cart after login if server persistence is implemented.
- Never trust client-supplied product prices, discounts, stock, totals, or shipping costs.
- Recalculate all amounts on the server from current database records.
- Validate stock again at checkout and reserve/decrement stock transactionally to prevent overselling.
- Use a payment-provider interface. Initial methods may include cash on delivery and manual bank transfer if suitable for the launch market. Add online payment only after credentials and webhook verification are configured.
- Create orders with immutable line-item snapshots (product name, SKU, variant, unit price, quantity, discount).
- Order status transitions must be validated server-side and recorded in an audit trail.
- Never show success until order/payment state is verified server-side.
- Support delivery address, contact phone, shipping method, order notes, and clear shipping/return policy.
- Add idempotency protection to order creation and payment webhook handling.

### Currency and region
- Use a configurable store currency. Default to PKR for local-market launch, but do not hard-code currency formatting or payment assumptions across the application.
- Store money as integer minor units (for PKR, integer rupees can be used if the product/business rules require it; document the chosen convention). Avoid floating-point arithmetic.
- Make tax, shipping, delivery zones, and payment methods configurable. Do not invent tax rates or legal promises.

## 7. Design and interaction direction

See `docs/UI_UX.md`. Key principles:

- Premium, modern, clean, product-first visual language
- Strong typography and restrained palette; product imagery carries the color
- Spacious editorial hero, but clear shop CTA above the fold
- Clear department navigation and useful mega menu
- High-quality product cards with consistent image ratios, price, sale treatment, stock state, quick add, and wishlist
- Product detail pages with gallery, variant selection, delivery/returns summary, specifications, and related products
- Smooth, subtle transitions; avoid animation overload
- Use motion only when it communicates hierarchy or state
- Responsive layouts designed mobile-first
- Respect `prefers-reduced-motion`
- Accessible focus states, semantic landmarks, keyboard operation, labels, and contrast
- Never use hover as the only way to reveal critical controls

## 8. Performance targets

Treat speed as a product requirement. Target, on representative mobile pages:

- Lighthouse Performance: 90+ where realistic; investigate every major regression
- LCP: <= 2.5 s
- INP: <= 200 ms
- CLS: <= 0.1
- Keep initial JavaScript small; prefer Server Components and progressive enhancement
- Use `next/image`, responsive `sizes`, modern formats, explicit dimensions/aspect ratios, and lazy-load below-the-fold images
- Preload only the true above-the-fold hero asset; do not preload every product image
- Use font subsets and preferably self-host optimized WOFF2 fonts
- Avoid autoplay video, giant background videos, heavy WebGL, and large animation libraries on critical routes
- Dynamically import non-critical interactive modules
- Use route-level loading boundaries and skeletons that preserve layout
- Cache public catalog data safely; never cache personalized cart/account/order data in a shared cache
- Add database indexes for real query patterns and inspect slow queries
- Avoid N+1 queries and over-fetching
- Use pagination/cursor loading rather than rendering an unlimited catalog
- Establish a performance budget and measure production builds, not only dev mode

## 9. Security baseline

Follow `docs/SECURITY_PERFORMANCE.md` as mandatory. In particular:

- Validate every untrusted input on the server with Zod or equivalent.
- Enforce authentication and authorization on every protected server action/route.
- Apply rate limits to login, registration, password reset, search, contact, checkout, coupon validation, and sensitive admin actions.
- Use distributed rate limiting in production if multiple server instances are possible.
- Use secure, HTTP-only, SameSite cookies through the supported auth library.
- Prevent IDOR by scoping database reads and writes to the authenticated user/role.
- Use parameterized queries; never concatenate user input into SQL.
- Sanitize/validate rich text and URLs; prevent stored/reflected XSS.
- Protect against CSRF where applicable; verify origins for sensitive mutations.
- Restrict CORS; do not use wildcard origins with credentials.
- Add security headers and a restrictive Content Security Policy compatible with the app.
- Verify payment webhooks using raw request body and provider signature.
- Use idempotency keys for checkout and webhook processing.
- Never log passwords, tokens, payment details, full addresses, or other sensitive personal data.
- Keep secrets in environment variables; commit only `.env.example`.
- Configure Supabase Row Level Security (RLS) for all exposed tables. Use least privilege.
- Add audit logs for admin actions and inventory/order status changes.
- Apply upload size/type limits and validate file content, not just filename.
- Return generic auth errors where appropriate to avoid account enumeration.

## 10. Database and migrations

Follow `docs/DATABASE.md`. Use version-controlled SQL migrations. Include indexes, foreign keys, check constraints, RLS policies, updated-at triggers where useful, and seed data for local development. Do not rely on manually editing production tables.

## 11. Quality gates

Before calling a milestone complete:

- `lint` passes
- `typecheck` passes
- unit/component tests pass
- relevant Playwright flows pass
- production build passes
- migrations apply cleanly to a fresh local database
- no secrets or service-role credentials appear in client bundles
- keyboard and mobile checks are completed
- no console errors on core routes
- README and `.env.example` are current

Critical Playwright flows:
1. Browse category → filter/sort → open product
2. Choose variant → add to cart → change quantity → remove
3. Guest checkout with valid address/contact
4. Reject tampered price/quantity/stock payloads
5. Verify order confirmation only after server-side order creation/payment verification
6. Register/login/logout/password reset
7. User A cannot access User B's account/order
8. Non-admin cannot access admin pages or mutations
9. Admin creates product and updates stock
10. Rate limits trigger correctly without blocking ordinary usage

## 12. Deliverables

Build and maintain:

- Working application
- Database migrations and seed script
- `.env.example`
- `README.md` with local setup, Supabase setup, migrations, tests, deployment, and operational notes
- `docs/` architecture, schema, security/performance, UI/UX, and task plan
- `IMPLEMENTATION_PLAN.md` with progress checkboxes
- Tests for critical business logic and security boundaries

## 13. First action

Inspect the repository and report:
- Current framework and package manager
- Existing features and reusable components
- Current database/auth setup
- Existing scripts and test coverage
- Missing environment variables (names only; never print secret values)
- Risks and recommended implementation sequence

Then create `IMPLEMENTATION_PLAN.md` and begin Milestone 0 from `docs/TASKS.md`. Do not generate the entire application in one unreviewed pass.
