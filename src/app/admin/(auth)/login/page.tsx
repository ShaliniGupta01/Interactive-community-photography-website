import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BrandMark, Wordmark } from "@/components/logo";
import LoginForm from "@/components/admin/login-form";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Team login",
};

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/admin");

  return (
    <div className="grid min-h-screen place-items-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-3">
          <BrandMark className="h-11 w-11" />
          <div>
            <Wordmark className="block text-lg" />
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Team sign in
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-line bg-card p-7 shadow-sm">
          <h1 className="font-display text-2xl font-bold">Welcome back</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Sign in to upload photographs, edit captions and manage events.
          </p>
          <div className="mt-6">
            <LoginForm />
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-ink-muted">
          First time here? The default credentials are in the project README and the in-app guide.
        </p>
      </div>
    </div>
  );
}
