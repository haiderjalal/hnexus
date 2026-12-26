"use server";

import { redirect } from "next/navigation";

import type { ActionState } from "@/features/admin/lib/actionState";
import { errorState } from "@/features/admin/lib/actionState";
import { toFieldErrors } from "@/features/admin/lib/formErrors";
import { loginSchema } from "@/features/admin/schemas/authSchemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Signs staff in. Failures return one generic message so the form does not
 * reveal whether an email address has an account.
 */
export async function loginAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email =
    typeof formData.get("email") === "string"
      ? String(formData.get("email")).trim()
      : "";
  const rawPassword = formData.get("password");
  const password = typeof rawPassword === "string" ? rawPassword : "";

  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) {
    return errorState(
      "Check the highlighted fields.",
      { email },
      toFieldErrors(parsed.error),
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return errorState("Email or password is incorrect.", { email });
  }

  const { data: isAdmin, error: roleError } = await supabase.rpc("is_admin", {
    check_user_id: data.user.id,
  });

  if (roleError || isAdmin !== true) {
    await supabase.auth.signOut();
    return errorState("This account does not have access to the admin panel.", {
      email,
    });
  }

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
