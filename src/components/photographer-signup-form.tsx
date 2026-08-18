"use client";

import { useActionState } from "react";
import { CameraIcon, Mail, Lock, UserRound } from "lucide-react";
import { Button, Field, TextArea, TextInput } from "@/components/admin/forms";
import { photographerSignupAction, type PhotographerSignupState } from "@/lib/actions";

const initialState: PhotographerSignupState = {};

export default function PhotographerSignupForm() {
  const [state, formAction, pending] = useActionState(photographerSignupAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" htmlFor="name">
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <TextInput id="name" name="name" placeholder="Full name" className="pl-10" required />
          </div>
        </Field>

        <Field label="Area / location" htmlFor="area">
          <TextInput id="area" name="area" placeholder="e.g. Delhi, India" required />
        </Field>
      </div>

      <Field label="Email address" htmlFor="email">
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <TextInput id="email" name="email" type="email" placeholder="you@example.com" className="pl-10" required />
        </div>
      </Field>

      <Field label="Password" htmlFor="password">
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <TextInput id="password" name="password" type="password" placeholder="••••••••" className="pl-10" required />
        </div>
      </Field>

      <Field label="Short statement" htmlFor="statement">
        <TextInput id="statement" name="statement" placeholder="Capturing everyday life through my lens." />
      </Field>

      <Field label="About you" htmlFor="bio">
        <TextArea id="bio" name="bio" placeholder="Tell the community a little about your photography journey." />
      </Field>

      <Field label="What photography means to you" htmlFor="photographyMeaning">
        <TextArea id="photographyMeaning" name="photographyMeaning" placeholder="Photography helps me see the city in a different way." />
      </Field>

      <Field label="Portrait image URL" htmlFor="portraitUrl" hint="Optional — leave blank to use your initials avatar.">
        <div className="relative">
          <CameraIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <TextInput id="portraitUrl" name="portraitUrl" type="url" placeholder="https://example.com/portrait.jpg" className="pl-10" />
        </div>
      </Field>

      {state.error && (
        <p role="alert" className="rounded-xl bg-brand-soft px-3 py-2 text-sm font-medium text-brand-deep">
          {state.error}
        </p>
      )}

      <Button type="submit" variant="brand" className="w-full" disabled={pending}>
        {pending ? "Creating profile…" : "Create photographer profile"}
      </Button>
    </form>
  );
}
