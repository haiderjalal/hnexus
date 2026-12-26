"use client";

import { useActionState, type ReactElement } from "react";

import { saveCategoryAction } from "@/features/admin/actions/categoryActions";
import {
  CheckboxField,
  TextAreaField,
  TextField,
} from "@/features/admin/components/FormFields";
import { FormMessage } from "@/features/admin/components/FormMessage";
import { SubmitButton } from "@/features/admin/components/SubmitButton";
import type { CategoryRow } from "@/features/admin/data/types";
import { IDLE_ACTION_STATE } from "@/features/admin/lib/actionState";

interface CategoryFormProps {
  category?: CategoryRow;
}

export function CategoryForm({ category }: CategoryFormProps): ReactElement {
  const action = saveCategoryAction.bind(null, category?.id ?? null);
  const [state, formAction] = useActionState(action, IDLE_ACTION_STATE);
  const value = (name: string, fallback: string): string =>
    state.values[name] ?? fallback;

  return (
    <form action={formAction} className="grid max-w-2xl gap-5" noValidate>
      <FormMessage state={state} />
      <TextField
        name="name"
        label="Name"
        required
        defaultValue={value("name", category?.name ?? "")}
        error={state.fieldErrors.name}
        hint="Shown to shoppers, for example Home Décor."
      />
      <TextField
        name="slug"
        label="URL slug"
        defaultValue={value("slug", category?.slug ?? "")}
        error={state.fieldErrors.slug}
        hint="Leave empty to create it from the name."
      />
      <TextAreaField
        name="description"
        label="Description"
        rows={3}
        defaultValue={value("description", category?.description ?? "")}
        error={state.fieldErrors.description}
      />
      <TextField
        name="sortOrder"
        label="Display order"
        type="number"
        inputMode="numeric"
        defaultValue={value("sortOrder", String(category?.sort_order ?? 0))}
        error={state.fieldErrors.sortOrder}
        hint="Lower numbers appear first."
      />
      <CheckboxField
        name="isActive"
        label="Visible on the storefront"
        defaultChecked={category?.is_active ?? true}
      />
      <div>
        <SubmitButton>
          {category ? "Save department" : "Create department"}
        </SubmitButton>
      </div>
    </form>
  );
}
