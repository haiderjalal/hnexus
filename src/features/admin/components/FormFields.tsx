import type { ReactElement } from "react";

import {
  errorClass,
  hintClass,
  inputClass,
  labelClass,
} from "@/features/admin/components/formStyles";

interface BaseFieldProps {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

interface TextFieldProps extends BaseFieldProps {
  defaultValue?: string;
  type?: "text" | "email" | "password" | "number" | "url";
  placeholder?: string;
  inputMode?: "text" | "decimal" | "numeric";
  autoComplete?: string;
}

/** Labelled text input. Errors are linked with aria-describedby. */
export function TextField({
  name,
  label,
  error,
  hint,
  required,
  defaultValue,
  type = "text",
  placeholder,
  inputMode,
  autoComplete,
}: TextFieldProps): ReactElement {
  const describedBy =
    [error ? `${name}-error` : null, hint ? `${name}-hint` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
        {required ? <span className="text-ember-deep"> *</span> : null}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        inputMode={inputMode}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={inputClass}
      />
      {hint ? (
        <p id={`${name}-hint`} className={hintClass}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${name}-error`} className={errorClass}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface TextAreaFieldProps extends BaseFieldProps {
  defaultValue?: string;
  rows?: number;
}

export function TextAreaField({
  name,
  label,
  error,
  hint,
  required,
  defaultValue,
  rows = 4,
}: TextAreaFieldProps): ReactElement {
  const describedBy =
    [error ? `${name}-error` : null, hint ? `${name}-hint` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
        {required ? <span className="text-ember-deep"> *</span> : null}
      </label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={inputClass}
      />
      {hint ? (
        <p id={`${name}-hint`} className={hintClass}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${name}-error`} className={errorClass}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface SelectFieldProps extends BaseFieldProps {
  defaultValue?: string;
  options: readonly { value: string; label: string }[];
}

export function SelectField({
  name,
  label,
  error,
  hint,
  required,
  defaultValue,
  options,
}: SelectFieldProps): ReactElement {
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
        {required ? <span className="text-ember-deep"> *</span> : null}
      </label>
      <select
        id={name}
        name={name}
        defaultValue={defaultValue}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={inputClass}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint ? <p className={hintClass}>{hint}</p> : null}
      {error ? (
        <p id={`${name}-error`} className={errorClass}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface CheckboxFieldProps {
  name: string;
  label: string;
  defaultChecked?: boolean;
  hint?: string;
}

export function CheckboxField({
  name,
  label,
  defaultChecked,
  hint,
}: CheckboxFieldProps): ReactElement {
  return (
    <div className="flex items-start gap-3">
      <input
        id={name}
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        aria-describedby={hint ? `${name}-hint` : undefined}
        className="mt-1 size-4 accent-ember"
      />
      <div>
        <label htmlFor={name} className="text-sm font-medium">
          {label}
        </label>
        {hint ? (
          <p id={`${name}-hint`} className={hintClass}>
            {hint}
          </p>
        ) : null}
      </div>
    </div>
  );
}
