import type { ReactElement } from "react";

interface BrandMarkProps {
  className?: string;
}

/**
 * The hnexus mark: an ink tile holding a continuous lowercase "h" whose
 * ember node marks the point of connection. Single source of truth for the
 * logo geometry; `src/app/icon.svg` mirrors it for the favicon.
 */
export function BrandMark({ className }: BrandMarkProps): ReactElement {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="48" height="48" rx="12" className="fill-ink" />
      <path
        d="M16 15V36M16 28c0-5.5 2.5-9 8.5-9H28c4 0 7 2.8 7 7.5V36"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-paper"
      />
      <circle cx="16" cy="11" r="4.5" className="fill-ember" />
    </svg>
  );
}
