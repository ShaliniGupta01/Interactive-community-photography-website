"use client";

import { useActionState } from "react";
import { Lock, User } from "lucide-react";
import { loginAction, type LoginState } from "@/lib/actions";
import { Button, TextInput } from "@/components/admin/forms";

const initialState: LoginState = {};

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="username" className="mb-1.5 block text-sm font-semibold text-ink">
          Username
        </label>
        <div className="relative">
          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <TextInput
            id="username"
            name="username"
            autoComplete="username"
            placeholder="your username"
            className="pl-10"
            required
          />
        </div>
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-ink">
          Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <TextInput
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            className="pl-10"
            required
          />
        </div>
      </div>

      {state.error && (
        <p role="alert" className="rounded-xl bg-brand-soft px-3 py-2 text-sm font-medium text-brand-deep">
          {state.error}
        </p>
      )}

      <Button type="submit" variant="brand" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
