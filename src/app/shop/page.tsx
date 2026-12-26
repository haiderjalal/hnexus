import type { Metadata } from "next";
import type { ReactElement } from "react";

import { CatalogPlaceholder } from "@/components/feedback/CatalogPlaceholder";

export const metadata: Metadata = {
  title: "Shop all products",
  description: "Browse every hnexus department in one place.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage(): ReactElement {
  return <CatalogPlaceholder title="Shop all products" />;
}
