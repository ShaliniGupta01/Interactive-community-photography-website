import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PhotographerLoginForm from "@/components/photographer-login-form";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Photographer login",
};

export default async function PhotographerLoginPage() {
  const session = await getSession();
  if (session?.role === "photographer") redirect("/photographers/profile");

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-3xl border border-line bg-card p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Photographer login</p>
        <h1 className="mt-3 font-display text-4xl font-bold">Welcome back</h1>
        <p className="mt-3 text-ink-soft">Sign in to manage your profile and post new photographs.</p>

        <div className="mt-6">
          <PhotographerLoginForm />
        </div>

        <p className="mt-5 text-sm text-ink-soft">
          New here? <Link href="/photographers/signup" className="font-semibold text-brand">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
