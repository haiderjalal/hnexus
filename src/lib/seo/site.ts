import { STORE_NAME } from "@/constants/store";

export const SITE_NAME = STORE_NAME;

const DEFAULT_SITE_URL = "http://localhost:3000";

/**
 * Canonical site origin from `NEXT_PUBLIC_SITE_URL`. An invalid value throws
 * at build time so misconfiguration fails loudly instead of shipping wrong
 * canonical URLs.
 */
export function getSiteUrl(): URL {
  return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL);
}

export const SITE_DESCRIPTION =
  "Electronics, home décor and kitchen accessories, chosen as one considered collection.";
