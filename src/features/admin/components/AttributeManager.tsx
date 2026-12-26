"use client";

import { useActionState, type ReactElement } from "react";

import {
  addAttributeAction,
  deleteAttributeAction,
} from "@/features/admin/actions/variantActions";
import { TextField } from "@/features/admin/components/FormFields";
import { FormMessage } from "@/features/admin/components/FormMessage";
import { SubmitButton } from "@/features/admin/components/SubmitButton";
import { buttonClasses } from "@/components/ui/ButtonLink";
import { IDLE_ACTION_STATE } from "@/features/admin/lib/actionState";

export function AttributeForm({
  productId,
}: {
  productId: string;
}): ReactElement {
  const [state, formAction] = useActionState(
    addAttributeAction.bind(null, productId),
    IDLE_ACTION_STATE,
  );
  const value = (name: string): string => state.values[name] ?? "";

  return (
    <form
      action={formAction}
      className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      noValidate
    >
      <div className="sm:col-span-3">
        <FormMessage state={state} />
      </div>
      <TextField
        name="key"
        label="Specification"
        placeholder="Material"
        defaultValue={value("key")}
        error={state.fieldErrors.key}
      />
      <TextField
        name="value"
        label="Value"
        placeholder="Stoneware"
        defaultValue={value("value")}
        error={state.fieldErrors.value}
      />
      <SubmitButton>Add specification</SubmitButton>
    </form>
  );
}

export function AttributeDeleteButton({
  productId,
  attributeId,
}: {
  productId: string;
  attributeId: string;
}): ReactElement {
  const [state, action] = useActionState(
    deleteAttributeAction.bind(null, productId, attributeId),
    IDLE_ACTION_STATE,
  );

  return (
    <form action={action} className="grid justify-items-end gap-2">
      <FormMessage state={state} />
      <button
        type="submit"
        className={`${buttonClasses("secondary")} min-h-9 px-4 text-xs`}
      >
        Remove
      </button>
    </form>
  );
}
