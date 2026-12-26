/** Result shape returned by every admin form action to `useActionState`. */
export interface ActionState {
  status: "idle" | "success" | "error";
  message: string | null;
  fieldErrors: Record<string, string>;
  /** Submitted values, echoed back so inputs keep what staff typed on error. */
  values: Record<string, string>;
}

export const IDLE_ACTION_STATE: ActionState = {
  status: "idle",
  message: null,
  fieldErrors: {},
  values: {},
};

export function errorState(
  message: string,
  values: Record<string, string> = {},
  fieldErrors: Record<string, string> = {},
): ActionState {
  return { status: "error", message, fieldErrors, values };
}
