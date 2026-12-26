"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import {
  getProductById,
  insertProduct,
  updateProduct,
  type ProductWrite,
} from "@/features/admin/data/productRepository";
import type { ActionState } from "@/features/admin/lib/actionState";
import { errorState } from "@/features/admin/lib/actionState";
import { describeDatabaseError } from "@/features/admin/lib/databaseErrors";
import {
  readAllStrings,
  readCheckbox,
  readString,
} from "@/features/admin/lib/formData";
import { isUuid, toFieldErrors } from "@/features/admin/lib/formErrors";
import { rupeesToMinorUnits } from "@/features/admin/lib/money";
import { slugify } from "@/features/admin/lib/slug";
import { productSchema } from "@/features/admin/schemas/catalogSchemas";

/**
 * Creates or updates a product. Prices are converted from rupees to paisa on
 * the server. A product gets its publish date the first time it becomes active.
 */
export async function saveProductAction(
  productId: string | null,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdminSession();
  const values = readAllStrings(formData);

  if (productId && !isUuid(productId)) {
    return errorState("Unknown product.", values);
  }

  const name = readString(formData, "name");
  const parsed = productSchema.safeParse({
    categoryId: readString(formData, "categoryId"),
    name,
    slug: readString(formData, "slug") || slugify(name),
    brand: readString(formData, "brand"),
    sku: readString(formData, "sku"),
    shortDescription: readString(formData, "shortDescription"),
    description: readString(formData, "description"),
    status: readString(formData, "status") || "draft",
    priceRupees: readString(formData, "priceRupees"),
    compareAtRupees: readString(formData, "compareAtRupees"),
    isFeatured: readCheckbox(formData, "isFeatured"),
    seoTitle: readString(formData, "seoTitle"),
    seoDescription: readString(formData, "seoDescription"),
  });

  if (!parsed.success) {
    return errorState(
      "Please fix the highlighted fields.",
      values,
      toFieldErrors(parsed.error),
    );
  }

  const existing = productId ? await getProductById(supabase, productId) : null;
  if (productId && !existing) {
    return errorState("This product no longer exists.", values);
  }

  const data = parsed.data;
  const publishedAt =
    data.status === "active"
      ? (existing?.published_at ?? new Date().toISOString())
      : (existing?.published_at ?? null);

  const write: ProductWrite = {
    category_id: data.categoryId,
    name: data.name,
    slug: data.slug,
    brand: data.brand,
    sku: data.sku,
    short_description: data.shortDescription,
    description: data.description,
    status: data.status,
    price_minor: rupeesToMinorUnits(data.priceRupees),
    compare_at_price_minor:
      data.compareAtRupees === ""
        ? null
        : rupeesToMinorUnits(data.compareAtRupees),
    is_featured: data.isFeatured,
    seo_title: data.seoTitle,
    seo_description: data.seoDescription,
    published_at: publishedAt,
  };

  let savedId = productId;
  try {
    if (productId) {
      await updateProduct(supabase, productId, write);
    } else {
      savedId = await insertProduct(supabase, write);
    }
  } catch (error) {
    return errorState(describeDatabaseError(error), values);
  }

  revalidatePath("/admin/products");
  if (savedId) revalidatePath(`/admin/products/${savedId}`);

  if (!productId && savedId) {
    redirect(`/admin/products/${savedId}`);
  }

  return {
    status: "success",
    message: "Product saved.",
    fieldErrors: {},
    values,
  };
}
