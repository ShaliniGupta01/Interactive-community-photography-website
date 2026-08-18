import Link from "next/link";
import { ArrowRight, ImageIcon, Users } from "lucide-react";
import { getAdminInbox, getAllPhotos, getExhibitions, getStats } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [stats, photos, exhibitions, inbox] = await Promise.all([
    getStats(),
    getAllPhotos(),
    getExhibitions(),
    getAdminInbox(),
  ]);

  const quick = [
    { href: "/admin/photos", label: "Add a photograph", desc: "Upload a new image and caption" },
    { href: "/admin/photographers", label: "Add a photographer", desc: "Create a participant profile" },
    { href: "/admin/exhibitions", label: "Add an event", desc: "Publish a show or exhibition date" },
    { href: "/admin/settings", label: "Edit site settings", desc: "Film link, contact & socials" },
  ];

  return (
    <div>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Dashboard</p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Hello 👋</h1>
        <p className="mt-2 max-w-xl text-ink-soft">
          Everything you need to keep the gallery, stories and events up to date — no code
          required.
        </p>
      </header>

      <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Photographs", value: stats.photos },
          { label: "Photographers", value: stats.photographers },
          { label: "Themes", value: stats.themes },
          { label: "Events", value: exhibitions.length },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-card p-5">
            <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              {s.label}
            </dt>
            <dd className="mt-1 font-display text-4xl font-bold text-ink">{s.value}</dd>
          </div>
        ))}
      </dl>

      <Link href="/admin/inbox" className="mt-6 flex items-center justify-between rounded-2xl border border-brand/20 bg-brand-soft p-5 transition-colors hover:bg-brand/10">
        <span><span className="block font-display text-xl font-bold">Updates & enquiries</span><span className="mt-1 block text-sm text-ink-soft">{inbox.newEnquiryCount} new {inbox.newEnquiryCount === 1 ? "enquiry" : "enquiries"} · {inbox.unreadCount} unread update{inbox.unreadCount === 1 ? "" : "s"}</span></span><ArrowRight className="h-5 w-5 text-brand" />
      </Link>

      <div className="mt-8">
        <h2 className="font-display text-xl font-bold">Quick actions</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {quick.map((q) => (
            <Link
              key={q.href}
              href={q.href}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <span>
                <span className="block font-display text-lg font-bold text-ink">{q.label}</span>
                <span className="mt-0.5 block text-sm text-ink-soft">{q.desc}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-ink-muted transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <ImageIcon className="h-5 w-5 text-brand" /> Recently added
          </h2>
          <Link href="/admin/photos" className="text-sm font-semibold text-brand hover:underline">
            Manage all →
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {photos.slice(0, 12).map((p) => (
            <Link
              key={p.id}
              href="/admin/photos"
              className="group aspect-square overflow-hidden rounded-xl border border-line bg-cream"
            >
              <img
                src={p.imageUrl}
                alt={p.title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 flex items-center gap-3 rounded-2xl bg-amber-soft p-4 text-sm text-amber-deep">
        <Users className="h-5 w-5 shrink-0" />
        <p>
          Need a hand? Read the{" "}
          <Link href="/admin/guide" className="font-semibold underline">
            onboarding guide
          </Link>{" "}
          for step-by-step instructions.
        </p>
      </div>
    </div>
  );
}
