import { z } from "zod";

export const inventoryAdjustmentSchema = z.object({
  variantId: z.uuid("Unknown variant."),
  delta: z.coerce
    .number()
    .int("Enter a whole number.")
    .min(-100000)
    .max(100000)
    .refine((value) => value !== 0, "Adjustment must not be zero."),
  reason: z.string().trim().min(1, "Give a reason for the change.").max(200),
});
