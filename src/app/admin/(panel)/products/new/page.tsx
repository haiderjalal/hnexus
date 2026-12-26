import type { Metadata } from "next";
import type { ReactElement } from "react";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import { listCategories } from "@/features/admin/data/categoryRepository";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { ProductForm } from "@/features/admin/components/ProductForm";

export const metadata: Metadata = { title: "New product" };

export default async function NewProductPage(): Promise<ReactElement> {
  const { supabase } = await requireAdminSession();
  const categories = await listCategories(supabase);

  return (
    <>
      <AdminPageHeader
        title="New product"
        description="Save the details first. Photos, variants, and specifications are added on the next screen."
      />
      {categories.length === 0 ? (
        <p className="text-ink-soft">
          Create a department before adding products.
        </p>
      ) : (
        <ProductForm categories={categories} />
      )}
    </>
  );
}
