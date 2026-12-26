"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import {
  insertCategory,
  updateCategory,
  type CategoryWrite,
} from "@/features/admin/data/categoryRepository";
import type { ActionState } from "@/features/admin/lib/actionState";
import { errorState } from "@/features/admin/lib/actionState";
import { describeDatabaseError } from "@/features/admin/lib/databaseErrors";
import {
  readAllStrings,
  readCheckbox,
  readString,
} from "@/features/admin/lib/formData";
import { isUuid, toFieldErrors } from "@/features/admin/lib/formErrors";
import { slugify } from "@/features/admin/lib/slug";
import { categorySchema } from "@/features/admin/schemas/catalogSchemas";

export async function saveCategoryAction(
  categoryId: string | null,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdminSession();
  const values = readAllStrings(formData);

  if (categoryId && !isUuid(categoryId)) {
    return errorState("Unknown department.", values);
  }

  const name = readString(formData, "name");
  const parsed = categorySchema.safeParse({
    name,
    slug: readString(formData, "slug") || slugify(name),
    description: readString(formData, "description"),
    sortOrder: readString(formData, "sortOrder") || "0",
    isActive: readCheckbox(formData, "isActive"),
  });

  if (!parsed.success) {
    return errorState(
      "Check the highlighted fields.",
      values,
      toFieldErrors(parsed.error),
    );
  }

  const write: CategoryWrite = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description,
    sort_order: parsed.data.sortOrder,
    is_active: parsed.data.isActive,
  };

  let savedId = categoryId;
  try {
    if (categoryId) {
      await updateCategory(supabase, categoryId, write);
    } else {
      savedId = await insertCategory(supabase, write);
    }
  } catch (error) {
    return errorState(describeDatabaseError(error), values);
  }

  revalidatePath("/admin/categories");

  if (!categoryId && savedId) {
    redirect(`/admin/categories/${savedId}`);
  }

  return {
    status: "success",
    message: "Department saved.",
    fieldErrors: {},
    values,
  };
}
