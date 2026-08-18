"use client";

import { useActionState } from "react";
import { Lock, Mail } from "lucide-react";
import { Button, Field, TextInput } from "@/components/admin/forms";
import { photographerLoginAction, type LoginState } from "@/lib/actions";

const initialState: LoginState = {};

export default function PhotographerLoginForm() {
  const [state, formAction, pending] = useActionState(photographerLoginAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <Field label="Email address" htmlFor="username">
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <TextInput id="username" name="username" type="email" placeholder="you@example.com" className="pl-10" required />
        </div>
      </Field>

      <Field label="Password" htmlFor="password">
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <TextInput id="password" name="password" type="password" placeholder="••••••••" className="pl-10" required />
        </div>
      </Field>

      {state.error && (
        <p role="alert" className="rounded-xl bg-brand-soft px-3 py-2 text-sm font-medium text-brand-deep">
          {state.error}
        </p>
      )}

      <Button type="submit" variant="brand" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in as photographer"}
      </Button>
    </form>
  );
}
