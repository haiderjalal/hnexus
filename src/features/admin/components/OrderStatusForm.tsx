"use client";

import { useActionState, type ReactElement } from "react";

import { changeOrderStatusAction } from "@/features/admin/actions/orderActions";
import {
  SelectField,
  TextAreaField,
} from "@/features/admin/components/FormFields";
import { FormMessage } from "@/features/admin/components/FormMessage";
import { SubmitButton } from "@/features/admin/components/SubmitButton";
import { IDLE_ACTION_STATE } from "@/features/admin/lib/actionState";
import {
  ORDER_STATUS_LABELS,
  ORDER_TRANSITIONS,
  type OrderStatus,
} from "@/features/admin/lib/orderStatus";

interface OrderStatusFormProps {
  orderId: string;
  currentStatus: OrderStatus;
}

/** Offers only the next statuses the workflow allows; the database re-checks them. */
export function OrderStatusForm({
  orderId,
  currentStatus,
}: OrderStatusFormProps): ReactElement {
  const [state, formAction] = useActionState(
    changeOrderStatusAction.bind(null, orderId),
    IDLE_ACTION_STATE,
  );
  const nextStatuses = ORDER_TRANSITIONS[currentStatus];

  if (nextStatuses.length === 0) {
    return (
      <p className="text-sm text-ink-soft">
        This order is complete. No further status changes are possible.
      </p>
    );
  }

  return (
    <form action={formAction} className="grid max-w-md gap-4" noValidate>
      <FormMessage state={state} />
      <SelectField
        name="status"
        label="New status"
        required
        defaultValue={nextStatuses[0]}
        options={nextStatuses.map((status) => ({
          value: status,
          label: ORDER_STATUS_LABELS[status],
        }))}
        error={state.fieldErrors.status}
      />
      <TextAreaField
        name="note"
        label="Note for the order history"
        rows={2}
        defaultValue={state.values.note ?? ""}
        error={state.fieldErrors.note}
      />
      <div>
        <SubmitButton pendingLabel="Updating…">Update status</SubmitButton>
      </div>
    </form>
  );
}
