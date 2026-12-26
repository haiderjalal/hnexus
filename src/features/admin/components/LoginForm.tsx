"use client";

import { useActionState, type ReactElement } from "react";

import { loginAction } from "@/features/admin/actions/authActions";
import { IDLE_ACTION_STATE } from "@/features/admin/lib/actionState";
import { FormMessage } from "@/features/admin/components/FormMessage";
import { SubmitButton } from "@/features/admin/components/SubmitButton";
import { TextField } from "@/features/admin/components/FormFields";

export function LoginForm(): ReactElement {
  const [state, formAction] = useActionState(loginAction, IDLE_ACTION_STATE);

  return (
    <form action={formAction} className="grid gap-5" noValidate>
      <FormMessage state={state} />
      <TextField
        name="email"
        label="Email"
        type="email"
        autoComplete="username"
        defaultValue={state.values.email ?? ""}
        error={state.fieldErrors.email}
        required
      />
      <TextField
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={state.fieldErrors.password}
        required
      />
      <SubmitButton pendingLabel="Signing in…">Sign in</SubmitButton>
    </form>
  );
}
