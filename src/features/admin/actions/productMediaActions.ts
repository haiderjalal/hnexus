"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import {
  getProductById,
  listImages,
} from "@/features/admin/data/productRepository";
import type { ActionState } from "@/features/admin/lib/actionState";
import { errorState } from "@/features/admin/lib/actionState";
import { describeDatabaseError } from "@/features/admin/lib/databaseErrors";
import { readAllStrings, readString } from "@/features/admin/lib/formData";
import { isUuid } from "@/features/admin/lib/formErrors";
import {
  MAX_IMAGE_BYTES,
  detectImageType,
} from "@/features/admin/lib/imageValidation";
import { PRODUCT_MEDIA_BUCKET } from "@/features/admin/lib/storage";
import { imageAltSchema } from "@/features/admin/schemas/catalogSchemas";

/**
 * Uploads a product photo. The file's bytes decide its type (JPEG, PNG, or
 * WebP), not its name or browser-reported MIME type. If the database insert
 * fails, the stored file is removed so no orphan is left behind.
 */
export async function uploadProductImageAction(
  productId: string,
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdminSession();
  const values = readAllStrings(formData);

  if (!isUuid(productId)) return errorState("Unknown product.", values);

  const altParsed = imageAltSchema.safeParse({
    altText: readString(formData, "altText"),
  });
  if (!altParsed.success) {
    return errorState("Describe the image before uploading.", values, {
      altText: altParsed.error.issues[0]?.message ?? "Describe the image.",
    });
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return errorState("Choose an image to upload.", values, {
      file: "Choose an image.",
    });
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return errorState("Images must be 5 MB or smaller.", values, {
      file: "Image is too large.",
    });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectImageType(bytes);
  if (!detected) {
    return errorState("Upload a JPEG, PNG, or WebP image.", values, {
      file: "This file is not a supported image.",
    });
  }

  const product = await getProductById(supabase, productId);
  if (!product) return errorState("This product no longer exists.", values);

  const existing = await listImages(supabase, productId);
  const storagePath = `products/${productId}/${randomUUID()}.${detected.extension}`;

  const { error: uploadError } = await supabase.storage
    .from(PRODUCT_MEDIA_BUCKET)
    .upload(storagePath, bytes, {
      contentType: detected.mimeType,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    return errorState(
      "The image could not be uploaded. Please try again.",
      values,
    );
  }

  const { error: insertError } = await supabase.from("product_images").insert({
    product_id: productId,
    storage_path: storagePath,
    alt_text: altParsed.data.altText,
    sort_order: existing.length,
    is_primary: existing.length === 0,
  });

  if (insertError) {
    await supabase.storage.from(PRODUCT_MEDIA_BUCKET).remove([storagePath]);
    return errorState(describeDatabaseError(insertError), values);
  }

  revalidatePath(`/admin/products/${productId}`);
  return {
    status: "success",
    message: "Image uploaded.",
    fieldErrors: {},
    values,
  };
}

/** Deletes an image record and its stored file. Promotes another image if needed. */
export async function deleteProductImageAction(
  productId: string,
  imageId: string,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdminSession();

  if (!isUuid(productId) || !isUuid(imageId)) {
    return errorState("Unknown image.");
  }

  const { data: image, error: lookupError } = await supabase
    .from("product_images")
    .select("id, storage_path, is_primary")
    .eq("id", imageId)
    .eq("product_id", productId)
    .maybeSingle();

  if (lookupError) return errorState(describeDatabaseError(lookupError));
  if (!image) return errorState("This image no longer exists.");

  const { error: deleteError } = await supabase
    .from("product_images")
    .delete()
    .eq("id", imageId)
    .eq("product_id", productId);

  if (deleteError) return errorState(describeDatabaseError(deleteError));

  const { error: storageError } = await supabase.storage
    .from(PRODUCT_MEDIA_BUCKET)
    .remove([image.storage_path]);

  if (storageError) {
    return errorState(
      "The image was removed from the product, but its file could not be deleted. Remove it in Supabase Storage.",
    );
  }

  if (image.is_primary) {
    const remaining = await listImages(supabase, productId);
    const next = remaining[0];
    if (next) {
      await supabase
        .from("product_images")
        .update({ is_primary: true })
        .eq("id", next.id);
    }
  }

  revalidatePath(`/admin/products/${productId}`);
  return {
    status: "success",
    message: "Image deleted.",
    fieldErrors: {},
    values: {},
  };
}

/** Makes one image the product's main photo; the others are demoted first. */
export async function setPrimaryImageAction(
  productId: string,
  imageId: string,
  _previous: ActionState,
  _formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdminSession();

  if (!isUuid(productId) || !isUuid(imageId)) {
    return errorState("Unknown image.");
  }

  const { error: clearError } = await supabase
    .from("product_images")
    .update({ is_primary: false })
    .eq("product_id", productId)
    .eq("is_primary", true);
  if (clearError) return errorState(describeDatabaseError(clearError));

  const { error: setError } = await supabase
    .from("product_images")
    .update({ is_primary: true })
    .eq("id", imageId)
    .eq("product_id", productId);
  if (setError) return errorState(describeDatabaseError(setError));

  revalidatePath(`/admin/products/${productId}`);
  return {
    status: "success",
    message: "Main photo updated.",
    fieldErrors: {},
    values: {},
  };
}
