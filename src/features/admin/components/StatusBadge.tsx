import type { ReactElement } from "react";

const TONE: Record<string, string> = {
  active: "border-ink text-ink",
  draft: "border-line text-ink-soft",
  archived: "border-line text-ink-soft line-through",
  pending: "border-ember text-ember-deep",
  confirmed: "border-ink text-ink",
  processing: "border-ink text-ink",
  shipped: "border-ink text-ink",
  delivered: "border-ink bg-ink text-paper",
  cancelled: "border-line text-ink-soft line-through",
  returned: "border-ember text-ember-deep",
};

/** Text label plus outline style, so status is never conveyed by colour alone. */
export function StatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}): ReactElement {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${TONE[status] ?? "border-line text-ink-soft"}`}
    >
      {label ?? status}
    </span>
  );
}
