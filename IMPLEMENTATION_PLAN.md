# hnexus — Implementation Plan

Status legend: `[x]` done and verified · `[ ]` pending · `[~]` partially done

## 1. Repository findings

- Starting state: only `CLAUDE.md`, `README.md` (starter brief), and `docs/` (PRD, architecture, database, UI/UX, security/performance, tasks). No application code, no `package.json`, not a git repository.
- Parent folder `D:\Projects\CLAUDE.md` belongs to a different project (PeptoLogics). Its rules were not applied; `hnexus/CLAUDE.md` is the governing brief.
- Toolchain: Node 26, npm 11. Scaffolded with `create-next-app@latest` (Next.js 16.5.3, React 19.3.1, Tailwind 4.3.3, TypeScript strict, ESLint 10 flat config).
- Reusable: nothing yet. Greenfield.

## 2. Reference study and decisions

| Topic              | Decision                                                                                                                                                                             | Alternatives rejected                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Visual identity    | Original "hnexus" brand — see `docs/BRAND.md`                                                                                                                                        | Copying Osmo or Smooothy styling (prohibited by brief)                         |
| Fonts              | Fraunces (display) + Inter (UI) via `next/font`                                                                                                                                      | Reference sites' proprietary fonts (no licence)                                |
| Currency           | PKR, stored in **minor units (paisa)** as `bigint`, `currency char(3)` on every money row                                                                                            | Floating point (forbidden); whole rupees (loses paisa precision for discounts) |
| Payments (launch)  | Cash on delivery + manual bank transfer behind a provider interface                                                                                                                  | Online gateway now (needs credentials and webhooks)                            |
| Auth               | Supabase Auth with server session helpers                                                                                                                                            | Custom auth (unnecessary risk)                                                 |
| Rate limiting      | Upstash Redis in production; in-memory fallback in development only                                                                                                                  | Per-instance limits (ineffective on serverless)                                |
| Carousel           | Custom accessible drag slider, used only for curated collections                                                                                                                     | Heavy animation library (budget)                                               |
| Package manager    | npm                                                                                                                                                                                  | —                                                                              |
| Cache Components   | Disabled for now. Incompatible with `dynamicParams = false` (needed for real 404 status on unknown departments); public catalog caching will be configured explicitly in Milestone 3 | Enabling it now (blocks the 404 contract)                                      |
| Added dependencies | `prettier` (required by CLAUDE.md, formatting); `lucide-react` (mandated icon library, used for the mobile menu icon)                                                                | Other icon libraries (forbidden by brief)                                      |

### Assumptions (recorded, change if wrong)

- Launch market is Pakistan; default currency PKR, default country PK.
- Tax rates, shipping fees, and delivery zones are configuration, not code. None invented.
- Product, price, and stock data are demo/sample only and labelled as such in seeds.
- No testimonials, ratings, stock counts, or delivery promises anywhere.

## 3. Current architecture target

Modular monolith per `docs/ARCHITECTURE.md`: `src/app` (routing only) → `src/features` / `src/services` → `src/lib` (Supabase, validation, rate limit) → Supabase Postgres with RLS.

## 4. Milestones

### Milestone 0 — Foundation

- [x] Scaffold Next.js 16 App Router, TypeScript strict, Tailwind 4, ESLint
- [x] `package.json` scripts: `lint`, `typecheck`, `build`, `format`, `format:check`
- [x] Prettier configuration
- [x] Security headers and baseline CSP in `next.config.ts`
- [x] `.env.example` (names and descriptions only)
- [x] `.gitignore` allows `.env.example`
- [x] README rewritten with setup and quality gates
- [ ] Request-ID strategy (`src/proxy.ts`) — next step
- [ ] Initialise git repository and first commit on `chore/bootstrap` (awaiting your go-ahead)

### Milestone 2 — Design system and shell (started early because the home page needs it)

- [x] Brand logo (mark + wordmark) and favicon — `docs/BRAND.md`
- [x] Colour, type, and radius tokens in `globals.css`
- [x] Header with skip link, primary department navigation, and footer
- [ ] Header search, account, wishlist, and cart entry points (their routes do not exist yet; added with those features)
- [x] Mobile navigation via native `<details>` (no JS, keyboard operable)
- [x] Home page: hero, department entries (no invented products or claims)
- [x] Route-level `not-found`, `error`, and `loading`
- [x] `/shop`, `/category/[slug]` show an honest "catalogue is being prepared" state (no dead links)
- [ ] Mega menu with directional hover enhancement (click/focus first)
- [ ] Buttons/inputs/badges/price primitives in `src/components/ui`
- [x] No horizontal overflow at 375 px (verified in browser)
- [ ] Reduced-motion verification and 320 px check

### Milestone 1 — Database and identity (next)

- [ ] Supabase project setup instructions (local CLI or hosted staging) — needs your Supabase account
- [ ] Migrations `supabase/migrations/0001_*.sql`: profiles, user_roles, categories, products, variants, images, attributes, inventory_movements, carts, cart_items, addresses, orders, order_items, order_events
- [ ] Constraints, indexes, `updated_at` triggers, controlled status values
- [ ] RLS policies per `docs/DATABASE.md` §3
- [ ] Demo seed `supabase/seed.sql` clearly labelled sample data
- [ ] Generated TypeScript DB types
- [ ] Server auth helpers and role/ownership guards
- [ ] RLS tests with anon, two customers, admin

### Milestone 3 — Catalog and discovery (after 1)

- [ ] Catalog repository/service; home sections from real data
- [ ] `/shop`, `/category/[slug]`, `/product/[slug]` with URL-state filters, sort, cursor pagination
- [ ] `/search` with Zod validation, rate limit, 300 ms debounce, stale-response guard
- [ ] Gallery, variants, specifications
- [ ] Metadata, canonical URLs, sitemap, robots, Product JSON-LD

Note: `/shop` and `/category/[slug]` currently render an honest "catalog being prepared" state. They are replaced in this milestone.

### Milestones 4–8

Cart and checkout, accounts and orders, admin, hardening and launch, post-launch — as in `docs/TASKS.md`.

## 5. Risks

| Risk                                        | Mitigation                                                                   |
| ------------------------------------------- | ---------------------------------------------------------------------------- |
| Overselling under concurrent checkout       | Atomic stock RPC with conditional update; concurrency test in Milestone 4    |
| CSP breaking Next.js inline scripts         | Current policy allows inline scripts; move to nonce-based CSP in Milestone 7 |
| In-memory rate limits ineffective on Vercel | Upstash required in production; documented fallback                          |
| Google Fonts fetch at build time            | Fonts are self-hosted by `next/font` at build; no runtime request            |
| Scope size                                  | Milestones shipped in verified slices; no unreviewed full build              |

## 6. Verification log

Milestone 0 + shell (this session):

| Gate                            | Result                                                                                                                                |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`             | Pass                                                                                                                                  |
| `npm run lint`                  | Pass                                                                                                                                  |
| `npm run format:check`          | Pass                                                                                                                                  |
| `npm run build`                 | Pass — routes: `/`, `/shop`, `/category/electronics`, `/category/home-decor`, `/category/kitchen-accessories` (static), `/_not-found` |
| Production server, status codes | `/` 200, `/shop` 200, departments 200, `/category/nope` 404, `/nope` 404                                                              |
| Security headers                | CSP, `X-Frame-Options: DENY`, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy` present; `X-Powered-By` removed                |
| Browser (desktop)               | Home renders with brand tokens and logo; no console errors                                                                            |
| Browser (375 px)                | No horizontal overflow; mobile disclosure menu opens and lists departments                                                            |
| Not yet verified                | Keyboard-only walkthrough, reduced-motion behaviour, 320 px, Lighthouse, git/CI                                                       |
