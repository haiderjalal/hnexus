/** Reads one value from Next.js search params, ignoring repeated keys. */
export function firstParam(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Page numbers are zero-based and capped, so arbitrary input cannot request huge offsets. */
export function parsePage(value: string | undefined): number {
  const page = Number(value ?? "0");
  if (!Number.isInteger(page) || page < 0) return 0;
  return Math.min(page, 10000);
}

/** Returns the value only when it is one of the allowed options. */
export function parseOneOf<const T extends readonly string[]>(
  value: string | undefined,
  options: T,
): T[number] | undefined {
  return options.find((option) => option === value);
}
