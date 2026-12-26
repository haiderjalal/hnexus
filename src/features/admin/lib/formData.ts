/** Reads simple string values from FormData, never trusting their type. */
export function readString(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/** HTML checkboxes submit "on" when checked and are absent otherwise. */
export function readCheckbox(formData: FormData, name: string): boolean {
  return formData.get(name) === "on";
}

/** Collects every submitted string for echoing back into the form. */
export function readAllStrings(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") {
      values[key] = value;
    }
  }
  return values;
}
