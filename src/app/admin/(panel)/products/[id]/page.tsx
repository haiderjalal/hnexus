import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { ReactElement } from "react";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import { listCategories } from "@/features/admin/data/categoryRepository";
import {
  getProductById,
  listAttributes,
  listImages,
  listVariants,
} from "@/features/admin/data/productRepository";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import {
  AttributeDeleteButton,
  AttributeForm,
} from "@/features/admin/components/AttributeManager";
import {
  ImageItemActions,
  type ManagedImage,
} from "@/features/admin/components/ImageItemActions";
import { ImageUploadForm } from "@/features/admin/components/ImageUploadForm";
import { ProductForm } from "@/features/admin/components/ProductForm";
import { StatusBadge } from "@/features/admin/components/StatusBadge";
import { VariantActiveToggle } from "@/features/admin/components/VariantActiveToggle";
import { VariantForm } from "@/features/admin/components/VariantForm";
import { formatPkr } from "@/features/admin/lib/money";
import { isUuid } from "@/features/admin/lib/formErrors";
import { productMediaUrl } from "@/features/admin/lib/storage";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Edit product" };

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({
  params,
}: EditProductPageProps): Promise<ReactElement> {
  const { supabase } = await requireAdminSession();
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const product = await getProductById(supabase, id);
  if (!product) notFound();

  const [categories, variants, images, attributes] = await Promise.all([
    listCategories(supabase),
    listVariants(supabase, id),
    listImages(supabase, id),
    listAttributes(supabase, id),
  ]);

  const { url: supabaseUrl } = getSupabaseEnv();
  const managedImages: ManagedImage[] = images.map((image) => ({
    id: image.id,
    url: productMediaUrl(supabaseUrl, image.storage_path),
    altText: image.alt_text,
    isPrimary: image.is_primary,
  }));

  return (
    <>
      <AdminPageHeader
        title={product.name}
        description={`Status: ${product.status}. ${product.status === "active" ? "Visible to shoppers." : "Not visible to shoppers yet."}`}
      />

      <section aria-labelledby="details-heading" className="mb-14">
        <h2
          id="details-heading"
          className="mb-6 font-display text-2xl tracking-tight"
        >
          Details
        </h2>
        <ProductForm product={product} categories={categories} />
      </section>

      <section aria-labelledby="photos-heading" className="mb-14">
        <h2
          id="photos-heading"
          className="mb-2 font-display text-2xl tracking-tight"
        >
          Photos
        </h2>
        <p className="mb-6 text-ink-soft">
          The main photo appears first in listings. Upload as many gallery
          photos as you need.
        </p>
        {managedImages.length > 0 ? (
          <ul className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {managedImages.map((image) => (
              <ImageItemActions key={image.id} productId={id} image={image} />
            ))}
          </ul>
        ) : (
          <p className="mb-8 text-ink-soft">No photos yet.</p>
        )}
        <div className="max-w-xl rounded-xl border border-line bg-surface p-5">
          <h3 className="mb-4 text-base font-medium">Upload a photo</h3>
          <ImageUploadForm productId={id} />
        </div>
      </section>

      <section aria-labelledby="variants-heading" className="mb-14">
        <h2
          id="variants-heading"
          className="mb-6 font-display text-2xl tracking-tight"
        >
          Variants and stock
        </h2>
        {variants.length === 0 ? (
          <p className="mb-6 text-ink-soft">
            A product without variants is sold as a single item. Add variants
            for colours, sizes, or capacities.
          </p>
        ) : (
          <div className="mb-8 overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Variants</caption>
              <thead className="border-b border-line text-ink-soft">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Variant
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    SKU
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Price
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Stock
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Sale
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {variants.map((variant) => (
                  <tr
                    key={variant.id}
                    className="border-b border-line align-top last:border-0"
                  >
                    <td className="px-4 py-3">
                      <span className="font-medium">
                        {variant.name ?? "Standard"}
                      </span>
                      <span className="block text-xs text-ink-soft">
                        {Object.entries(variant.options)
                          .map(([key, value]) => `${key}: ${value}`)
                          .join(", ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">
                      {variant.sku ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      {variant.price_minor === null
                        ? "Product price"
                        : formatPkr(variant.price_minor)}
                    </td>
                    <td className="px-4 py-3">
                      {variant.stock_quantity}
                      <span className="block text-xs">
                        <Link href="/admin/inventory" className="underline">
                          Adjust stock
                        </Link>
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        status={variant.is_active ? "active" : "archived"}
                        label={variant.is_active ? "On sale" : "Hidden"}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <VariantActiveToggle
                        productId={id}
                        variantId={variant.id}
                        isActive={variant.is_active}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="max-w-2xl rounded-xl border border-line bg-surface p-5">
          <h3 className="mb-4 text-base font-medium">Add a variant</h3>
          <VariantForm productId={id} />
        </div>
      </section>

      <section aria-labelledby="specs-heading" className="mb-14">
        <h2
          id="specs-heading"
          className="mb-6 font-display text-2xl tracking-tight"
        >
          Specifications
        </h2>
        {attributes.length === 0 ? (
          <p className="mb-6 text-ink-soft">No specifications yet.</p>
        ) : (
          <dl className="mb-8 divide-y divide-line rounded-xl border border-line bg-surface">
            {attributes.map((attribute) => (
              <div
                key={attribute.id}
                className="grid grid-cols-[1fr_2fr_auto] items-center gap-4 px-4 py-3 text-sm"
              >
                <dt className="font-medium">{attribute.attribute_key}</dt>
                <dd className="text-ink-soft">{attribute.attribute_value}</dd>
                <AttributeDeleteButton
                  productId={id}
                  attributeId={attribute.id}
                />
              </div>
            ))}
          </dl>
        )}
        <div className="max-w-2xl rounded-xl border border-line bg-surface p-5">
          <h3 className="mb-4 text-base font-medium">Add a specification</h3>
          <AttributeForm productId={id} />
        </div>
      </section>
    </>
  );
}
