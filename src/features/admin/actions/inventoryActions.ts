"use server";

import { revalidatePath } from "next/cache";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import { adjustStock } from "@/features/admin/data/inventoryRepository";
import type { ActionState } from "@/features/admin/lib/actionState";
import { errorState } from "@/features/admin/lib/actionState";
import { describeDatabaseError } from "@/features/admin/lib/databaseErrors";
import { readAllStrings, readString } from "@/features/admin/lib/formData";
import { toFieldErrors } from "@/features/admin/lib/formErrors";
import { inventoryAdjustmentSchema } from "@/features/admin/schemas/inventorySchemas";

export async function adjustStockAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdminSession();
  const values = readAllStrings(formData);

  const parsed = inventoryAdjustmentSchema.safeParse({
    variantId: readString(formData, "variantId"),
    delta: readString(formData, "delta"),
    reason: readString(formData, "reason"),
  });

  if (!parsed.success) {
    return errorState(
      "Check the highlighted fields.",
      values,
      toFieldErrors(parsed.error),
    );
  }

  try {
    const newStock = await adjustStock(supabase, {
      variantId: parsed.data.variantId,
      delta: parsed.data.delta,
      reason: parsed.data.reason,
    });
    revalidatePath("/admin/inventory");
    revalidatePath("/admin");
    return {
      status: "success",
      message: `Stock updated. Now ${newStock} in stock.`,
      fieldErrors: {},
      values: {},
    };
  } catch (error) {
    return errorState(describeDatabaseError(error), values);
  }
}
