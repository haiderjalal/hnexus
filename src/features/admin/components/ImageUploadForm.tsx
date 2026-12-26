"use client";

import { useActionState, type ReactElement } from "react";

import { uploadProductImageAction } from "@/features/admin/actions/productMediaActions";
import { TextField } from "@/features/admin/components/FormFields";
import { FormMessage } from "@/features/admin/components/FormMessage";
import { SubmitButton } from "@/features/admin/components/SubmitButton";
import {
  errorClass,
  hintClass,
  labelClass,
} from "@/features/admin/components/formStyles";
import { IDLE_ACTION_STATE } from "@/features/admin/lib/actionState";

interface ImageUploadFormProps {
  productId: string;
}

export function ImageUploadForm({
  productId,
}: ImageUploadFormProps): ReactElement {
  const action = uploadProductImageAction.bind(null, productId);
  const [state, formAction] = useActionState(action, IDLE_ACTION_STATE);

  return (
    <form
      action={formAction}
      encType="multipart/form-data"
      className="grid gap-4"
      noValidate
    >
      <FormMessage state={state} />
      <div>
        <label htmlFor="file" className={labelClass}>
          Photo
          <span className="text-ember-deep"> *</span>
        </label>
        <input
          id="file"
          name="file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          aria-invalid={state.fieldErrors.file ? true : undefined}
          aria-describedby={
            state.fieldErrors.file ? "file-error file-hint" : "file-hint"
          }
          className="mt-1.5 block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-paper"
        />
        <p id="file-hint" className={hintClass}>
          JPEG, PNG, or WebP, up to 5 MB. Square or 4:5 photos work best.
        </p>
        {state.fieldErrors.file ? (
          <p id="file-error" className={errorClass}>
            {state.fieldErrors.file}
          </p>
        ) : null}
      </div>
      <TextField
        name="altText"
        label="Description for screen readers"
        required
        defaultValue={state.values.altText ?? ""}
        error={state.fieldErrors.altText}
        hint="Describe what the photo shows, for example “Ceramic vase in matte white”."
      />
      <div>
        <SubmitButton pendingLabel="Uploading…">Upload photo</SubmitButton>
      </div>
    </form>
  );
}
