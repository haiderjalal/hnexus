import type { Metadata } from "next";
import type { ReactElement, ReactNode } from "react";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import { AdminShell } from "@/features/admin/components/AdminShell";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

interface AdminPanelLayoutProps {
  children: ReactNode;
}

/** Every admin page passes through this check. Non-admins receive a 404. */
export default async function AdminPanelLayout({
  children,
}: AdminPanelLayoutProps): Promise<ReactElement> {
  await requireAdminSession();
  return <AdminShell>{children}</AdminShell>;
}
