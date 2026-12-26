/**
 * Converts a rupee amount typed by staff ("1500" or "1499.5") into integer
 * paisa. String arithmetic avoids floating-point error entirely.
 */
const RUPEE_INPUT_PATTERN = /^\d{1,9}(\.\d{1,2})?$/;

export function isRupeeInput(value: string): boolean {
  return RUPEE_INPUT_PATTERN.test(value);
}

export function rupeesToMinorUnits(value: string): number {
  if (!isRupeeInput(value)) {
    throw new Error("Invalid rupee amount");
  }
  const [whole, fraction = ""] = value.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

/** Formats paisa for display, e.g. 150000 -> "PKR 1,500.00". */
export function formatPkr(minorUnits: number): string {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    minimumFractionDigits: 2,
  }).format(minorUnits / 100);
}

/** Converts stored paisa to a rupee string for form inputs, e.g. 150050 -> "1500.50". */
export function minorUnitsToRupeesInput(minorUnits: number | null): string {
  if (minorUnits === null) return "";
  const whole = Math.trunc(minorUnits / 100);
  const fraction = String(minorUnits % 100).padStart(2, "0");
  return `${whole}.${fraction}`;
}
