/**
 * Derives a URL slug from a display name: "Home Décor" -> "home-decor".
 * Diacritics are stripped so slugs stay ASCII and readable.
 */
export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
