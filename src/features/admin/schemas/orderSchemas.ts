import { z } from "zod";

import { ORDER_STATUSES } from "@/features/admin/lib/orderStatus";

export const orderStatusChangeSchema = z.object({
  orderId: z.uuid("Unknown order."),
  status: z.enum(ORDER_STATUSES, { message: "Choose a valid status." }),
  note: z
    .string()
    .trim()
    .max(500)
    .transform((value) => (value === "" ? null : value)),
});

export const orderStatusFilterSchema = z.enum(ORDER_STATUSES).optional();
