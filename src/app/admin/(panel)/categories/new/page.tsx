import type { Metadata } from "next";
import type { ReactElement } from "react";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import { CategoryForm } from "@/features/admin/components/CategoryForm";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";

export const metadata: Metadata = { title: "New department" };

export default async function NewCategoryPage(): Promise<ReactElement> {
  await requireAdminSession();
  return (
    <>
      <AdminPageHeader title="New department" />
      <CategoryForm />
    </>
  );
}
