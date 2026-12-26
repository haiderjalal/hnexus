import { z } from "zod";

/** First error message per field, shaped for the form's inline messages. */
export function toFieldErrors(error: z.ZodError): Record<string, string> {
  const flattened = z.flattenError(error).fieldErrors as Record<
    string,
    string[] | undefined
  >;
  const result: Record<string, string> = {};
  for (const [field, messages] of Object.entries(flattened)) {
    const first = messages?.[0];
    if (first) result[field] = first;
  }
  return result;
}

export function isUuid(value: string): boolean {
  return z.uuid().safeParse(value).success;
}
