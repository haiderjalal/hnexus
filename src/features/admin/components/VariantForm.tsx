"use client";

import { useActionState, type ReactElement } from "react";

import { addVariantAction } from "@/features/admin/actions/variantActions";
import { TextField } from "@/features/admin/components/FormFields";
import { FormMessage } from "@/features/admin/components/FormMessage";
import { SubmitButton } from "@/features/admin/components/SubmitButton";
import { IDLE_ACTION_STATE } from "@/features/admin/lib/actionState";

interface VariantFormProps {
  productId: string;
}

/** Adds a size, colour, or capacity option with opening stock. */
export function VariantForm({ productId }: VariantFormProps): ReactElement {
  const [state, formAction] = useActionState(
    addVariantAction.bind(null, productId),
    IDLE_ACTION_STATE,
  );
  const value = (name: string): string => state.values[name] ?? "";

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2" noValidate>
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
      <TextField
        name="name"
        label="Variant name"
        placeholder="Black, 1 L, Large"
        defaultValue={value("name")}
        error={state.fieldErrors.name}
      />
      <TextField
        name="sku"
        label="Variant SKU"
        defaultValue={value("sku")}
        error={state.fieldErrors.sku}
      />
      <TextField
        name="optionKey"
        label="Option name"
        placeholder="color, size, capacity"
        defaultValue={value("optionKey")}
        error={state.fieldErrors.optionKey}
      />
      <TextField
        name="optionValue"
        label="Option value"
        placeholder="Black, 1 L"
        defaultValue={value("optionValue")}
        error={state.fieldErrors.optionValue}
      />
      <TextField
        name="priceRupees"
        label="Price override (PKR)"
        inputMode="decimal"
        defaultValue={value("priceRupees")}
        error={state.fieldErrors.priceRupees}
        hint="Leave empty to use the product price."
      />
      <TextField
        name="stockQuantity"
        label="Opening stock"
        type="number"
        inputMode="numeric"
        defaultValue={value("stockQuantity") || "0"}
        error={state.fieldErrors.stockQuantity}
      />
      <div className="sm:col-span-2">
        <SubmitButton>Add variant</SubmitButton>
      </div>
    </form>
  );
}
