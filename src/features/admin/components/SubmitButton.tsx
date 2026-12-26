"use client";

import { useFormStatus } from "react-dom";
import type { ReactElement, ReactNode } from "react";

import { buttonClasses, type ButtonVariant } from "@/components/ui/ButtonLink";

interface SubmitButtonProps {
  children: ReactNode;
  pendingLabel?: string;
  variant?: ButtonVariant;
}

/** Disables itself while its form submits, to prevent duplicate saves. */
export function SubmitButton({
  children,
  pendingLabel = "Saving…",
  variant = "primary",
}: SubmitButtonProps): ReactElement {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className={`${buttonClasses(variant)} disabled:opacity-60`}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
