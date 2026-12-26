import type { Metadata } from "next";
import type { ReactElement } from "react";

import { Logo } from "@/components/brand/Logo";
import { LoginForm } from "@/features/admin/components/LoginForm";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage(): ReactElement {
  return (
    <div className="flex min-h-dvh flex-1 items-center justify-center px-4 py-16">
      <main id="main" className="w-full max-w-sm">
        <div className="mb-8">
          <Logo />
        </div>
        <h1 className="font-display text-3xl tracking-tight">Staff sign in</h1>
        <p className="mt-2 mb-8 text-ink-soft">
          Use your admin account. Accounts are created by an existing
          administrator.
        </p>
        <LoginForm />
      </main>
    </div>
  );
}
