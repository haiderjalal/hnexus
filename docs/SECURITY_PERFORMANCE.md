# Security, Abuse Prevention, and Performance Standards

## 1. Input validation and request boundaries

- Validate path params, query params, headers, cookies, and request bodies on the server.
- Use Zod schemas with strict object shapes and explicit maximum lengths.
- Reject unknown or malformed fields where appropriate.
- Normalize search strings; cap length (e.g. 100 characters) and page size (e.g. 24–48).
- Bound quantities and pagination values.
- Never rely on client validation alone.
- Avoid returning internal database/provider errors.

## 2. Debouncing versus rate limiting

These solve different problems:

### Client-side debounce
- Debounce search input by approximately 250–350 ms.
- Cancel or ignore stale in-flight responses so old queries cannot overwrite newer results.
- Do not send a request for every keystroke.
- Use a minimum query length where appropriate.
- Keep the input responsive and provide a clear state.

### Server-side rate limiting
- Apply limits to each endpoint regardless of client debounce.
- Use a distributed store such as Upstash Redis in production/serverless deployments.
- Use a documented in-memory fallback only for local development; it is not safe across multiple instances.
- Key limits by a combination of route, authenticated user ID when available, and trusted client IP. Do not trust arbitrary forwarded headers unless set by the hosting platform.
- Return HTTP 429 with a `Retry-After` header.
- Use separate policies for authentication, search, contact, checkout, coupons, and admin mutations.
- Avoid limits so strict that ordinary shoppers behind shared NAT are blocked.

Suggested starting policies; tune using traffic and abuse telemetry:

| Endpoint | Starting policy |
|---|---|
| Search suggestions | 30 requests/minute per IP; client debounce 300 ms |
| Login | 10 attempts/10 minutes per IP plus account-aware protections |
| Register | 5 attempts/hour per IP |
| Password reset | 5 requests/hour per IP and generic response |
| Contact form | 5 submissions/10 minutes per IP |
| Coupon validation | 10 attempts/minute per user/IP |
| Checkout creation | 5 attempts/10 minutes per user/session, plus idempotency |
| Admin writes | 60/minute per admin, adjusted by action |

These are initial configuration values, not universal guarantees. Add monitoring and tune carefully.

## 3. Authentication and authorization

- Use Supabase Auth supported session handling for Next.js.
- Keep session cookies secure, HTTP-only, and SameSite according to the auth library's guidance.
- Verify identity on the server for every protected action.
- Check role and resource ownership for every request.
- Protect against IDOR by querying user-owned resources with user scope.
- Use generic login/reset responses where appropriate.
- Add admin MFA if supported by the chosen auth configuration.
- Do not allow users to self-assign admin roles.
- Revalidate authorization in route handlers/server actions; middleware is only an early gate.

## 4. Database security

- Enable RLS on every table exposed through Supabase APIs.
- Use least-privilege policies and test them with anon, User A, User B, and admin.
- Do not expose service-role key to the client.
- Use parameterized queries and safe Supabase query APIs.
- Keep money, stock, order status, role assignment, and coupon usage server-controlled.
- Use constraints and transactions for invariants.
- Do not permit direct customer updates to trusted order/payment fields.

## 5. Web security

- Configure security headers: HSTS in production, `X-Content-Type-Options`, `Referrer-Policy`, frame restrictions/CSP, and a suitable `Permissions-Policy`.
- Build a restrictive Content Security Policy; document any required third-party origins.
- Restrict CORS to known origins; avoid wildcard with credentials.
- Protect state-changing operations against CSRF as appropriate; validate origin and use framework protections.
- Sanitize user-generated content and validate URLs.
- Restrict uploads by size, MIME type, and actual file signature; re-encode images where possible.
- Avoid unsafe HTML rendering.
- Do not leak stack traces or secrets in error messages.
- Set request body limits and timeouts where supported.

## 6. Payments and checkout

- Client totals are display hints only.
- Recalculate product prices, discounts, stock, shipping, and total on the server.
- Use idempotency keys for order creation.
- Verify webhook signatures against the raw request body.
- Store provider event IDs and make webhook processing idempotent.
- Never store raw card data.
- Do not mark an order paid based on a browser redirect.
- Keep payment-provider secrets server-only.
- Record state transitions and handle retries safely.

## 7. Logging and privacy

- Log request ID, route, status, duration, and safe domain event identifiers.
- Never log passwords, auth tokens, cookies, payment details, full addresses, or raw sensitive payloads.
- Redact PII from analytics and error reporting.
- Set retention policies for logs and personal data.
- Provide privacy/terms pages appropriate to the actual business and jurisdiction; obtain legal review before launch.

## 8. Performance engineering

### Core Web Vitals targets
- LCP <= 2.5 seconds
- INP <= 200 ms
- CLS <= 0.1
- Lighthouse mobile performance target >= 90 where practical

### Frontend
- Server Components by default.
- Avoid shipping large state libraries for simple interactions.
- Use `next/image` with responsive `sizes`, modern formats, and dimensions.
- Lazy-load below-the-fold images and non-critical modules.
- Preload only the main hero image and critical fonts.
- Use font subsets and limit font weights.
- Avoid layout shifts with fixed image aspect ratios and reserved spaces.
- Avoid autoplay media and heavy animation on initial render.
- Respect reduced motion.
- Use pagination or cursor-based loading for catalogs.
- Do not render hundreds of products at once.

### Backend and database
- Select only required columns.
- Add indexes for measured query patterns.
- Avoid N+1 requests.
- Cache public catalog data with explicit invalidation.
- Never use shared public caching for cart, account, checkout, or order data.
- Keep search result limits bounded.
- Add timeouts and graceful fallback for external providers.
- Measure query latency and API latency.

### Performance budgets
- Set a budget for initial route JS and review bundle analyzer output.
- Investigate large dependencies before merging.
- Track production Core Web Vitals, not only Lighthouse dev scores.
- Test on throttled mobile network/CPU.
- Keep hero asset optimized and responsive.

## 9. Operational readiness

- `.env.example` lists variable names and descriptions, never values.
- Rotate secrets if accidentally committed.
- Configure database backups and test restore procedure.
- Use staging before production migrations.
- Add error monitoring and uptime checks.
- Document rate-limit storage, cache invalidation, payment webhook setup, and incident response.
