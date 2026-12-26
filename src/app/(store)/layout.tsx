import type { ReactElement, ReactNode } from "react";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

interface StoreLayoutProps {
  children: ReactNode;
}

/** Public storefront chrome: header, main content, and footer. */
export default function StoreLayout({
  children,
}: StoreLayoutProps): ReactElement {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
