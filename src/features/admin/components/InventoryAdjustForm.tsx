"use client";

import { useActionState, type ReactElement } from "react";

import { adjustStockAction } from "@/features/admin/actions/inventoryActions";
import { TextField } from "@/features/admin/components/FormFields";
import { FormMessage } from "@/features/admin/components/FormMessage";
import { SubmitButton } from "@/features/admin/components/SubmitButton";
import { IDLE_ACTION_STATE } from "@/features/admin/lib/actionState";

export function InventoryAdjustForm({
  variantId,
}: {
  variantId: string;
}): ReactElement {
  const [state, formAction] = useActionState(
    adjustStockAction,
    IDLE_ACTION_STATE,
  );

  return (
    <form action={formAction} className="grid gap-3" noValidate>
      <input type="hidden" name="variantId" value={variantId} />
      <FormMessage state={state} />
      <TextField
        name="delta"
        label="Change (+ to add, − to remove)"
        type="number"
        inputMode="numeric"
        required
        defaultValue={state.values.delta ?? ""}
        error={state.fieldErrors.delta}
      />
      <TextField
        name="reason"
        label="Reason"
        required
        placeholder="Stock count, damaged, received"
        defaultValue={state.values.reason ?? ""}
        error={state.fieldErrors.reason}
      />
      <div>
        <SubmitButton pendingLabel="Updating…">Update stock</SubmitButton>
      </div>
    </form>
  );
}
