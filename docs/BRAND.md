# hnexus Brand

## Name and idea

**hnexus** is a _nexus_ — a point where three departments meet: Electronics, Home Décor, and Kitchen Accessories. The brand expresses that as one considered hub: a single quiet ink mark with one ember node, a warm paper canvas, and editorial type that lets products carry the colour.

## Logo

- **Mark:** an ink rounded square holding a lowercase "h" drawn as one continuous stroke. The stroke's top-left end carries an ember node: the point of connection. The mark reads as "h", as a connection, and as a hub.
- **Wordmark:** lowercase `hnexus` set in Fraunces (semibold, tight tracking), always placed beside the mark.
- **Files:** `src/components/brand/BrandMark.tsx` (inline SVG, single source), `src/components/brand/Logo.tsx` (mark + wordmark), `src/app/icon.svg` (favicon, same geometry).
- **Clear space:** at least the node's diameter on every side.
- **Minimum size:** mark 24 px; lockup 120 px wide.
- **Do not:** recolour the node to another hue, rotate the mark, outline the wordmark, or place the mark on busy imagery.

## Colour tokens

Defined in `src/app/globals.css` (`@theme`). Do not hard-code colours in components.

| Token        | Hex       | Use                                                        |
| ------------ | --------- | ---------------------------------------------------------- |
| `paper`      | `#F3EFE7` | Page background (warm stone, not pure white)               |
| `surface`    | `#FBF9F5` | Cards, inputs, raised panels                               |
| `ink`        | `#17150F` | Primary text, primary dark surfaces, logo mark             |
| `ink-soft`   | `#5A5548` | Secondary text (≈6.7:1 on paper)                           |
| `line`       | `#D9D2C3` | Borders and dividers                                       |
| `ember`      | `#B5421B` | Primary calls to action, the logo node (white text ≈5.8:1) |
| `ember-deep` | `#8E3114` | Hover and pressed state for ember                          |
| `clay`       | `#E3D3BC` | Home Décor placeholder tile                                |
| `sage`       | `#D5DDCF` | Kitchen Accessories placeholder tile                       |
| `slate`      | `#CBD3D8` | Electronics placeholder tile                               |

Department tiles are **placeholders for product photography**. They are labelled as such in code (`aria-hidden`, marked for replacement) and never replace real imagery in production paths.

## Typography

- **Display:** Fraunces (variable, OFL) via `next/font/google` — editorial headings only.
- **Interface and product data:** Inter (OFL) via `next/font/google` — everything else.
- Only 400, 500, 600 weights are loaded. Both fonts are subset to Latin.

The reference sites use proprietary typefaces (Haffer, Brisa). Those are not used here.

## Shape and motion

- Radius: `rounded-xl` (12 px) for cards and tiles, `rounded-full` for pill controls only.
- Borders over shadows; shadows reserved for overlays.
- Motion is limited to short opacity/transform transitions (≤ 300 ms). Everything respects `prefers-reduced-motion`.
- Smooth drag carousel (Smooothy-style) is reserved for curated collections, added in Milestone 3.

## Reference study

| Reference   | Taken as principle                                                                                                | Not copied                                          |
| ----------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Osmo Supply | Confident large display type, generous whitespace, pill navigation with a clear primary action, restrained motion | Brand, typeface, colours, layout, card choreography |
| Smooothy    | Drag-first featured slider with snapping and momentum, dark, minimal canvas for showcases                         | Brand, copy, code, bubble wordmark                  |
