"use client";

import { useActionState, type ReactElement } from "react";

import { saveProductAction } from "@/features/admin/actions/productActions";
import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from "@/features/admin/components/FormFields";
import { FormMessage } from "@/features/admin/components/FormMessage";
import { SubmitButton } from "@/features/admin/components/SubmitButton";
import type { ProductRow } from "@/features/admin/data/types";
import { IDLE_ACTION_STATE } from "@/features/admin/lib/actionState";
import { minorUnitsToRupeesInput } from "@/features/admin/lib/money";

interface ProductFormProps {
  product?: ProductRow;
  categories: readonly { id: string; name: string }[];
}

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft (hidden from shoppers)" },
  { value: "active", label: "Active (visible to shoppers)" },
  { value: "archived", label: "Archived (hidden, kept for records)" },
] as const;

/** Product details. Images, variants, and specifications are managed below this form. */
export function ProductForm({
  product,
  categories,
}: ProductFormProps): ReactElement {
  const action = saveProductAction.bind(null, product?.id ?? null);
  const [state, formAction] = useActionState(action, IDLE_ACTION_STATE);
  const value = (name: string, fallback: string): string =>
    state.values[name] ?? fallback;

  return (
    <form action={formAction} className="grid max-w-3xl gap-5" noValidate>
      <FormMessage state={state} />

      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          name="categoryId"
          label="Department"
          required
          defaultValue={value(
            "categoryId",
            product?.category_id ?? categories[0]?.id ?? "",
          )}
          options={categories.map((category) => ({
            value: category.id,
            label: category.name,
          }))}
          error={state.fieldErrors.categoryId}
        />
        <SelectField
          name="status"
          label="Status"
          required
          defaultValue={value("status", product?.status ?? "draft")}
          options={STATUS_OPTIONS}
          error={state.fieldErrors.status}
        />
      </div>

      <TextField
        name="name"
        label="Product name"
        required
        defaultValue={value("name", product?.name ?? "")}
        error={state.fieldErrors.name}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          name="slug"
          label="URL slug"
          defaultValue={value("slug", product?.slug ?? "")}
          error={state.fieldErrors.slug}
          hint="Leave empty to create it from the name."
        />
        <TextField
          name="brand"
          label="Brand"
          defaultValue={value("brand", product?.brand ?? "")}
          error={state.fieldErrors.brand}
        />
        <TextField
          name="sku"
          label="SKU"
          defaultValue={value("sku", product?.sku ?? "")}
          error={state.fieldErrors.sku}
        />
        <CheckboxField
          name="isFeatured"
          label="Feature on the home page"
          defaultChecked={product?.is_featured ?? false}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          name="priceRupees"
          label="Price (PKR)"
          required
          inputMode="decimal"
          defaultValue={value(
            "priceRupees",
            minorUnitsToRupeesInput(product?.price_minor ?? null),
          )}
          error={state.fieldErrors.priceRupees}
          hint="Enter rupees, for example 1500 or 1499.50."
        />
        <TextField
          name="compareAtRupees"
          label="Compare-at price (PKR)"
          inputMode="decimal"
          defaultValue={value(
            "compareAtRupees",
            minorUnitsToRupeesInput(product?.compare_at_price_minor ?? null),
          )}
          error={state.fieldErrors.compareAtRupees}
          hint="Optional. Must be higher than the price; shown as crossed-out."
        />
      </div>

      <TextField
        name="shortDescription"
        label="Short summary"
        defaultValue={value(
          "shortDescription",
          product?.short_description ?? "",
        )}
        error={state.fieldErrors.shortDescription}
        hint="One line shown in product listings."
      />
      <TextAreaField
        name="description"
        label="Description"
        rows={6}
        defaultValue={value("description", product?.description ?? "")}
        error={state.fieldErrors.description}
      />

      <details className="rounded-xl border border-line bg-surface p-5">
        <summary className="cursor-pointer text-sm font-medium">
          Search engine details
        </summary>
        <div className="mt-5 grid gap-5">
          <TextField
            name="seoTitle"
            label="SEO title"
            defaultValue={value("seoTitle", product?.seo_title ?? "")}
            error={state.fieldErrors.seoTitle}
            hint="Up to 70 characters."
          />
          <TextAreaField
            name="seoDescription"
            label="SEO description"
            rows={2}
            defaultValue={value(
              "seoDescription",
              product?.seo_description ?? "",
            )}
            error={state.fieldErrors.seoDescription}
            hint="Up to 160 characters."
          />
        </div>
      </details>

      <div>
        <SubmitButton>
          {product ? "Save product" : "Create product"}
        </SubmitButton>
      </div>
    </form>
  );
}
