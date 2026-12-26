import type { SupabaseClient } from "@supabase/supabase-js";
import { notFound, redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminSession {
  userId: string;
  supabase: SupabaseClient;
}

/**
 * Server-side admin gate used by every admin page and action.
 * - Not signed in: redirect to the login page.
 * - Signed in without the admin role: respond 404 so the admin area is not
 *   revealed to ordinary customers.
 * The database re-checks the role through is_admin() on every write.
 */
export async function requireAdminSession(): Promise<AdminSession> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/admin/login");
  }

  const { data: isAdmin, error: roleError } = await supabase.rpc("is_admin", {
    check_user_id: user.id,
  });

  if (roleError) {
    throw new Error(`Admin role check failed: ${roleError.message}`);
  }

  if (isAdmin !== true) {
    notFound();
  }

  return { userId: user.id, supabase };
}
