"use server";

import { revalidatePath } from "next/cache";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import { listAttributes } from "@/features/admin/data/productRepository";
import type { ActionState } from "@/features/admin/lib/actionState";
import { errorState } from "@/features/admin/lib/actionState";
import { describeDatabaseError } from "@/features/admin/lib/databaseErrors";
import { readAllStrings, readString } from "@/features/admin/lib/formData";
import { isUuid, toFieldErrors } from "@/features/admin/lib/formErrors";
import { rupeesToMinorUnits } from "@/features/admin/lib/money";
import {
  attributeSchema,
  variantSchema,
} from "@/features/admin/schemas/catalogSchemas";

/**
 * Adds a variant. Opening stock is recorded through adjust_inventory(), so
 * every unit in stock has an audit entry.
 */
export async function addVariantAction(
  productId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdminSession();
  const values = readAllStrings(formData);

  if (!isUuid(productId)) return errorState("Unknown product.", values);

  const parsed = variantSchema.safeParse({
    sku: readString(formData, "sku"),
    name: readString(formData, "name"),
    optionKey: readString(formData, "optionKey"),
    optionValue: readString(formData, "optionValue"),
    priceRupees: readString(formData, "priceRupees"),
    stockQuantity: readString(formData, "stockQuantity") || "0",
  });

  if (!parsed.success) {
    return errorState(
      "Check the highlighted fields.",
      values,
      toFieldErrors(parsed.error),
    );
  }

  const { sku, name, optionKey, optionValue, priceRupees, stockQuantity } =
    parsed.data;
  const options: Record<string, string> =
    optionKey !== null && optionValue !== null
      ? { [optionKey]: optionValue }
      : {};

  const { data: created, error: insertError } = await supabase
    .from("product_variants")
    .insert({
      product_id: productId,
      sku,
      name,
      options,
      price_minor: priceRupees === "" ? null : rupeesToMinorUnits(priceRupees),
      stock_quantity: 0,
    })
    .select("id")
    .single();

  if (insertError)
    return errorState(describeDatabaseError(insertError), values);

  const variantId = (created as { id: string }).id;
  if (stockQuantity > 0) {
    const { error: stockError } = await supabase.rpc("adjust_inventory", {
      p_variant_id: variantId,
      p_delta: stockQuantity,
      p_reason: "Opening stock",
    });
    if (stockError) {
      return errorState(
        "The variant was created, but its opening stock was not recorded. Set the stock from the inventory page.",
        values,
      );
    }
  }

  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/admin/inventory");
  return {
    status: "success",
    message: "Variant added.",
    fieldErrors: {},
    values: {},
  };
}

/** Turns a variant on or off for sale without deleting its stock history. */
export async function setVariantActiveAction(
  productId: string,
  variantId: string,
  nextActive: boolean,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdminSession();

  if (!isUuid(productId) || !isUuid(variantId))
    return errorState("Unknown variant.");

  const { error } = await supabase
    .from("product_variants")
    .update({ is_active: nextActive })
    .eq("id", variantId)
    .eq("product_id", productId);

  if (error) return errorState(describeDatabaseError(error));

  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/admin/inventory");
  return {
    status: "success",
    message: nextActive
      ? "Variant is on sale."
      : "Variant is hidden from sale.",
    fieldErrors: {},
    values: {},
  };
}

export async function addAttributeAction(
  productId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdminSession();
  const values = readAllStrings(formData);

  if (!isUuid(productId)) return errorState("Unknown product.", values);

  const parsed = attributeSchema.safeParse({
    key: readString(formData, "key"),
    value: readString(formData, "value"),
  });
  if (!parsed.success) {
    return errorState(
      "Check the highlighted fields.",
      values,
      toFieldErrors(parsed.error),
    );
  }

  const existing = await listAttributes(supabase, productId);
  const { error } = await supabase.from("product_attributes").insert({
    product_id: productId,
    attribute_key: parsed.data.key,
    attribute_value: parsed.data.value,
    display_order: existing.length,
  });

  if (error) return errorState(describeDatabaseError(error), values);

  revalidatePath(`/admin/products/${productId}`);
  return {
    status: "success",
    message: "Specification added.",
    fieldErrors: {},
    values: {},
  };
}

export async function deleteAttributeAction(
  productId: string,
  attributeId: string,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdminSession();

  if (!isUuid(productId) || !isUuid(attributeId))
    return errorState("Unknown specification.");

  const { error } = await supabase
    .from("product_attributes")
    .delete()
    .eq("id", attributeId)
    .eq("product_id", productId);

  if (error) return errorState(describeDatabaseError(error));

  revalidatePath(`/admin/products/${productId}`);
  return {
    status: "success",
    message: "Specification removed.",
    fieldErrors: {},
    values: {},
  };
}
