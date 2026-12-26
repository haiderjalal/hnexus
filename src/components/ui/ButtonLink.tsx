import Link from "next/link";
import type { ReactElement, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary";

const BASE_CLASSES =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-medium transition-colors duration-200";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-ember text-white hover:bg-ember-deep",
  secondary: "border border-ink text-ink hover:bg-ink hover:text-paper",
};

export function buttonClasses(variant: ButtonVariant = "primary"): string {
  return `${BASE_CLASSES} ${VARIANT_CLASSES[variant]}`;
}

interface ButtonLinkProps {
  href: string;
  variant?: ButtonVariant;
  children: ReactNode;
}

/** Navigation styled as a button. Use `Link` semantics, never a click handler. */
export function ButtonLink({
  href,
  variant = "primary",
  children,
}: ButtonLinkProps): ReactElement {
  return (
    <Link href={href} className={buttonClasses(variant)}>
      {children}
    </Link>
  );
}
