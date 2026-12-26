"use client";

import { useActionState, type ReactElement } from "react";

import { setVariantActiveAction } from "@/features/admin/actions/variantActions";
import { FormMessage } from "@/features/admin/components/FormMessage";
import { IDLE_ACTION_STATE } from "@/features/admin/lib/actionState";
import { buttonClasses } from "@/components/ui/ButtonLink";

interface VariantActiveToggleProps {
  productId: string;
  variantId: string;
  isActive: boolean;
}

export function VariantActiveToggle({
  productId,
  variantId,
  isActive,
}: VariantActiveToggleProps): ReactElement {
  const [state, action] = useActionState(
    setVariantActiveAction.bind(null, productId, variantId, !isActive),
    IDLE_ACTION_STATE,
  );

  return (
    <form action={action} className="grid gap-2">
      <FormMessage state={state} />
      <button
        type="submit"
        className={`${buttonClasses("secondary")} min-h-9 px-4 text-xs`}
      >
        {isActive ? "Hide from sale" : "Put on sale"}
      </button>
    </form>
  );
}
