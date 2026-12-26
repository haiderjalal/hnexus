import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import { listCategories } from "@/features/admin/data/categoryRepository";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { StatusBadge } from "@/features/admin/components/StatusBadge";
import { buttonClasses } from "@/components/ui/ButtonLink";

export const metadata: Metadata = { title: "Departments" };

export default async function CategoriesPage(): Promise<ReactElement> {
  const { supabase } = await requireAdminSession();
  const categories = await listCategories(supabase);

  return (
    <>
      <AdminPageHeader
        title="Departments"
        description="The main sections of the store. Lower display numbers appear first."
        actions={
          <Link href="/admin/categories/new" className={buttonClasses()}>
            New department
          </Link>
        }
      />
      {categories.length === 0 ? (
        <p className="text-ink-soft">
          No departments yet. Create one to start adding products.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Departments</caption>
            <thead className="border-b border-line text-ink-soft">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Name
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Slug
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Order
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Visibility
                </th>
                <th scope="col" className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr
                  key={category.id}
                  className="border-b border-line last:border-0"
                >
                  <td className="px-4 py-3 font-medium">{category.name}</td>
                  <td className="px-4 py-3 text-ink-soft">{category.slug}</td>
                  <td className="px-4 py-3">{category.sort_order}</td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      status={category.is_active ? "active" : "archived"}
                      label={category.is_active ? "Visible" : "Hidden"}
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/categories/${category.id}`}
                      className="font-medium text-ember-deep underline-offset-4 hover:underline"
                    >
                      Edit<span className="sr-only"> {category.name}</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
