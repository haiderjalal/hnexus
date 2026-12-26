import type { ReactElement } from "react";

import { BrandMark } from "@/components/brand/BrandMark";

/** Full lockup: mark beside the Fraunces wordmark. */
export function Logo(): ReactElement {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark className="size-8" />
      <span className="font-display text-2xl leading-none font-semibold tracking-tight">
        hnexus
      </span>
    </span>
  );
}
