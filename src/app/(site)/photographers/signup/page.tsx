import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PhotographerSignupForm from "@/components/photographer-signup-form";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Photographer sign up",
};

export default async function PhotographerSignupPage() {
  const session = await getSession();
  if (session?.role === "photographer") redirect("/photographers/profile");

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-3xl border border-line bg-card p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Join the project</p>
        <h1 className="mt-3 font-display text-4xl font-bold">Create your photographer profile</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Start sharing your photographs, tell your story and become part of the public photographer archive.
        </p>

        <div className="mt-8">
          <PhotographerSignupForm />
        </div>

        <p className="mt-5 text-sm text-ink-soft">
          Already have an account? <Link href="/photographers/login" className="font-semibold text-brand">Log in</Link>
        </p>
      </div>
    </div>
  );
}
