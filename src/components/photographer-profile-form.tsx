"use client";

import { useActionState } from "react";
import { Button, Field, TextArea, TextInput } from "@/components/admin/forms";
import { createPhotographerPhotoAction, type PhotographerPhotoState } from "@/lib/actions";

const emptyState: PhotographerPhotoState = {};

export default function PhotographerProfileForm() {
  const [state, formAction, pending] = useActionState(createPhotographerPhotoAction, emptyState);

  return (
    <form action={formAction} className="space-y-5 rounded-3xl border border-line bg-card p-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Add a new photo</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-ink">Share your latest image</h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" htmlFor="title">
          <TextInput id="title" name="title" placeholder="Morning walk on Manningham Lane" required />
        </Field>
        <Field label="Year" htmlFor="year">
          <TextInput id="year" name="year" type="number" defaultValue={new Date().getFullYear()} />
        </Field>
      </div>

      <Field label="Image URL" htmlFor="imageUrl">
        <TextInput id="imageUrl" name="imageUrl" type="url" placeholder="https://example.com/photo.jpg" required />
      </Field>

      <Field label="Image alt text" htmlFor="imageAlt">
        <TextInput id="imageAlt" name="imageAlt" placeholder="A resident walking through a local street in Bradford" />
      </Field>

      <Field label="Workshop or location" htmlFor="workshopLocation">
        <TextInput id="workshopLocation" name="workshopLocation" placeholder="Bradford city centre" />
      </Field>

      <Field label="Story" htmlFor="story">
        <TextArea id="story" name="story" placeholder="Tell the story behind the photograph." required />
      </Field>

      {state.error && (
        <p role="alert" className="rounded-xl bg-brand-soft px-3 py-2 text-sm font-medium text-brand-deep">
          {state.error}
        </p>
      )}

      {state.success && (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900">
          {state.success}
        </p>
      )}

      <Button type="submit" variant="brand" className="w-full" disabled={pending}>
        {pending ? "Posting photo…" : "Post photo"}
      </Button>
    </form>
  );
}
