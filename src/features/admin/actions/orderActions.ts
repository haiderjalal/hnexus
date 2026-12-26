"use server";

import { revalidatePath } from "next/cache";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import { setOrderStatus } from "@/features/admin/data/orderRepository";
import type { ActionState } from "@/features/admin/lib/actionState";
import { errorState } from "@/features/admin/lib/actionState";
import { describeDatabaseError } from "@/features/admin/lib/databaseErrors";
import { readAllStrings, readString } from "@/features/admin/lib/formData";
import { toFieldErrors } from "@/features/admin/lib/formErrors";
import {
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/features/admin/lib/orderStatus";
import { orderStatusChangeSchema } from "@/features/admin/schemas/orderSchemas";

export async function changeOrderStatusAction(
  orderId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdminSession();
  const values = readAllStrings(formData);

  const parsed = orderStatusChangeSchema.safeParse({
    orderId,
    status: readString(formData, "status"),
    note: readString(formData, "note"),
  });

  if (!parsed.success) {
    return errorState(
      "Check the highlighted fields.",
      values,
      toFieldErrors(parsed.error),
    );
  }

  try {
    await setOrderStatus(supabase, {
      orderId: parsed.data.orderId,
      status: parsed.data.status as OrderStatus,
      note: parsed.data.note,
    });
  } catch (error) {
    return errorState(describeDatabaseError(error), values);
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return {
    status: "success",
    message: `Order marked ${ORDER_STATUS_LABELS[parsed.data.status].toLowerCase()}.`,
    fieldErrors: {},
    values: {},
  };
}
