import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import { getCategoryById } from "@/features/admin/data/categoryRepository";
import { CategoryForm } from "@/features/admin/components/CategoryForm";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { isUuid } from "@/features/admin/lib/formErrors";

export const metadata: Metadata = { title: "Edit department" };

interface EditCategoryPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCategoryPage({
  params,
}: EditCategoryPageProps): Promise<ReactElement> {
  const { supabase } = await requireAdminSession();
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const category = await getCategoryById(supabase, id);
  if (!category) notFound();

  return (
    <>
      <AdminPageHeader title={`Edit ${category.name}`} />
      <CategoryForm category={category} />
    </>
  );
}
