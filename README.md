# hnexus

Premium multi-category storefront for **Electronics**, **Home Décor**, and **Kitchen Accessories**, built with Next.js 16 (App Router), TypeScript (strict), Tailwind CSS 4, and Supabase PostgreSQL.

## Documentation

- [`CLAUDE.md`](CLAUDE.md) — engineering instructions for this project
- [`IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md) — decisions, milestones, and verification log
- [`docs/BRAND.md`](docs/BRAND.md) — logo, colour, and type system
- [`docs/ADMIN.md`](docs/ADMIN.md) — admin panel setup, access model, and limits
- [`docs/PRD.md`](docs/PRD.md), [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/DATABASE.md`](docs/DATABASE.md), [`docs/UI_UX.md`](docs/UI_UX.md), [`docs/SECURITY_PERFORMANCE.md`](docs/SECURITY_PERFORMANCE.md), [`docs/TASKS.md`](docs/TASKS.md)

## Requirements

- Node.js 20 or later (developed on Node 26)
- npm

## Setup

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000. Fill in `.env.local` only when a feature needs the matching service (Supabase from Milestone 1). Never commit `.env.local`.

## Scripts

| Command                                   | Purpose                                   |
| ----------------------------------------- | ----------------------------------------- |
| `npm run dev`                             | Development server                        |
| `npm run build`                           | Production build (run before every merge) |
| `npm run start`                           | Serve the production build                |
| `npm run lint`                            | ESLint                                    |
| `npm run typecheck`                       | TypeScript, no emit                       |
| `npm run format` / `npm run format:check` | Prettier                                  |

## Project layout

```text
src/
  app/            Routes only (App Router). Layouts, pages, loading, error, not-found
  components/     brand/, layout/, ui/, feedback/ (shared, reusable)
  constants/      Departments, store defaults
  lib/seo/        Site URL and metadata helpers
docs/             Product, architecture, database, UI, security, and task docs
```

Business logic will live in `src/features` and `src/services` from Milestone 1 onward. Pages must not query the database directly.

## Status

- Brand: logo mark, favicon, colour and type tokens
- Shell: header with department navigation, mobile disclosure menu, footer
- Home page and department routes; `/shop` and department pages show an honest "catalogue is being prepared" state until the catalogue is published
- Admin panel at `/admin`: sign-in, dashboard, departments, products, photos, variants, inventory, orders, customers (see `docs/ADMIN.md`)
- Security headers and baseline Content Security Policy (`next.config.ts`)

Not yet built: storefront product pages, cart, checkout, customer accounts. See the plan for the order.

## Quality gates

Before a change is merged, all of these must pass:

```powershell
npm run typecheck
npm run lint
npm run format:check
npm run build
```

## Currency and money

Money is stored as integer minor units (paisa for PKR), never as floating point. The default store currency is set in `src/constants/store.ts`. Tax, shipping, and payment methods are configuration, not hard-coded rules.
