# UI/UX Direction

## 1. Creative direction

Build an original premium retail identity: **editorial product storytelling meets practical, high-conversion commerce**.

Reference observations:
- Osmo Supply: confident type, editorial hierarchy, generous whitespace, strong image-led sections, polished navigation, and purposeful interaction details. Adapt the craft and pacing—not its exact content or visual identity.
- Smooothy: smooth draggable slider with configurable snapping, momentum/settling, responsive activation, and event-driven state. Use this interaction model sparingly for curated product collections, not for essential navigation or the entire catalog.

## 2. Visual system

Create design tokens before building pages:
- Neutral foundation: warm off-white or soft stone background, near-black text, subtle gray borders.
- One distinctive accent color for calls to action and active states. Choose after creating a cohesive palette; avoid generic rainbow gradients.
- Typography: expressive display face for editorial headings, highly legible sans-serif for product data and controls. Use a small number of weights and subsets.
- Spacing: consistent 4/8px-based scale.
- Radius: restrained and consistent; avoid rounding every element excessively.
- Shadows: subtle and reserved for overlays/elevation.
- Product imagery: consistent crop, neutral backgrounds where possible, editorial lifestyle images for storytelling.

Do not use placeholder gradients as a substitute for real product imagery. If assets are unavailable, create a coherent local placeholder system clearly marked for replacement.

## 3. Home page structure

1. Slim announcement strip for a real promotion or delivery message; hide if no verified message exists.
2. Header: logo, department navigation, search, account, wishlist, cart.
3. Hero: strong headline, one concise supporting line, clear Shop CTA, one high-quality visual. Avoid giant video.
4. Department cards: Electronics, Home Décor, Kitchen Accessories.
5. Featured collection with clear product cards and optional smooth drag carousel.
6. Editorial split section: explain a real product-selection or quality promise.
7. New arrivals / best sellers only when based on real data or clearly labeled merchandising.
8. Trust strip: only verified shipping, returns, support, and payment information.
9. Newsletter signup only if a working consent-aware integration exists.
10. Footer with department links, policies, contact, and social links.

## 4. Navigation

- Desktop: compact header with clear category navigation and accessible mega menu.
- Mega menu should open on click/focus and may use directional hover enhancement; do not require hover.
- Mobile: accessible menu drawer with visible close button, focus management, and scroll lock.
- Search is easy to reach on all breakpoints.
- Cart count updates promptly and is announced accessibly.

## 5. Product listing

- Clear title, category intro, result count.
- Filter sidebar on desktop; accessible filter drawer on mobile.
- Sort control with explicit labels.
- Active filters appear as removable chips and are represented in URL parameters.
- Product grid uses stable image ratios and responsive columns.
- Cards show name, price, sale price where valid, variant summary, and stock state.
- Quick add only when a default/selected variant is unambiguous; otherwise link to product detail.
- Wishlist action has accessible label and state.
- Loading skeletons preserve final card dimensions.

## 6. Product detail

- Gallery with thumbnails, zoom or modal where useful; keyboard operable.
- Product title, brand, SKU where useful, price, sale treatment, availability.
- Variant selectors as labeled controls, not color-only dots.
- Quantity selector with min/max.
- Add-to-cart CTA with pending/success/error states.
- Delivery/returns summary with links to actual policy.
- Description and structured specifications.
- Related products based on category or explicit admin curation.
- On mobile, consider a sticky add-to-cart bar only if it does not obscure content.

## 7. Cart and checkout

- Cart clearly lists image, title, selected variant, quantity, unit price, line total, and remove action.
- Show subtotal, shipping, discounts, and total separately.
- Checkout uses a clear step flow without unnecessary account creation.
- Inline validation with accessible error messages.
- Do not hide fees until the final step.
- Show payment method details and order review before submission.
- Prevent accidental duplicate submission.

## 8. Motion and Smooothy-inspired interactions

Use motion to add polish, not delay:
- Smooth horizontal drag for curated featured collections.
- Snap to card positions where appropriate.
- Pointer/touch support and visible controls.
- Disable or simplify motion under `prefers-reduced-motion`.
- Avoid hijacking vertical scroll.
- Provide keyboard controls and focusable slide items.
- Do not initialize off-screen heavy animation.
- Do not use WebGL for essential product content.
- Keep transitions short and avoid animating layout-heavy properties where possible.

## 9. Accessibility and responsive design

- WCAG 2.2 AA target.
- Semantic HTML, correct heading order, landmarks, labels, alt text.
- Visible focus indicators and full keyboard support.
- Color contrast checked for text and controls.
- Touch targets comfortably sized.
- Responsive from 320px width upward.
- No horizontal overflow.
- Respect browser zoom and reduced-motion preference.
- Test at mobile, tablet, laptop, and wide desktop sizes.

## 10. Content integrity

Never invent:
- customer reviews or star ratings
- product specifications or compatibility claims
- stock levels or scarcity messages
- discounts, crossed-out prices, or sale deadlines
- shipping speed, free delivery, or return guarantees
- partner/payment logos

Use realistic demo content only in seed/development environments and label it as sample data.
