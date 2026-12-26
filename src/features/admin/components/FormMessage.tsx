import type { ReactElement } from "react";

import type { ActionState } from "@/features/admin/lib/actionState";

interface FormMessageProps {
  state: ActionState;
}

/** Announced to screen readers: errors use role=alert, success uses role=status. */
export function FormMessage({ state }: FormMessageProps): ReactElement | null {
  if (!state.message) return null;

  const isError = state.status === "error";
  return (
    <p
      role={isError ? "alert" : "status"}
      className={
        isError
          ? "rounded-lg border border-ember/40 bg-surface px-4 py-3 text-sm text-ember-deep"
          : "rounded-lg border border-line bg-surface px-4 py-3 text-sm text-ink"
      }
    >
      {state.message}
    </p>
  );
}
