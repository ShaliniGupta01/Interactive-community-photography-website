"use client";

import { useActionState } from "react";
import { submitEnquiryAction, type EnquiryState } from "@/lib/actions";

const initial: EnquiryState = {};
type Kind = "client_project" | "print_order" | "photographer_booking";

export default function EnquiryForm({ kind, subject = "", photographerId, photoId }: { kind: Kind; subject?: string; photographerId?: number; photoId?: number }) {
  const [state, action, pending] = useActionState(submitEnquiryAction, initial);
  const label = kind === "client_project" ? "Send project enquiry" : kind === "print_order" ? "Send print enquiry" : "Request a booking";
  return <form action={action} className="mt-8 space-y-4 rounded-3xl border border-line bg-card p-6">
    <input type="hidden" name="kind" value={kind} /><input type="hidden" name="subject" value={subject} />
    {photographerId && <input type="hidden" name="photographerId" value={photographerId} />}{photoId && <input type="hidden" name="photoId" value={photoId} />}
    <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Your name<input name="name" required className="mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2.5 font-normal outline-none focus:border-brand" /></label><label className="text-sm font-semibold">Email address<input name="email" type="email" required className="mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2.5 font-normal outline-none focus:border-brand" /></label></div>
    <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Organisation <span className="font-normal text-ink-muted">(optional)</span><input name="organisation" className="mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2.5 font-normal outline-none focus:border-brand" /></label><label className="text-sm font-semibold">Phone <span className="font-normal text-ink-muted">(optional)</span><input name="phone" className="mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2.5 font-normal outline-none focus:border-brand" /></label></div>
    <label className="block text-sm font-semibold">How can we help?<textarea name="message" required rows={4} className="mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2.5 font-normal outline-none focus:border-brand" placeholder="Tell us about your requirements, dates and budget." /></label>
    {state.error && <p role="alert" className="rounded-xl bg-brand-soft px-3 py-2 text-sm text-brand-deep">{state.error}</p>}{state.success && <p className="rounded-xl bg-teal-soft px-3 py-2 text-sm text-teal-deep">{state.success}</p>}
    <button disabled={pending} className="rounded-full bg-brand px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-deep disabled:opacity-60">{pending ? "Sending…" : label}</button>
  </form>;
}
