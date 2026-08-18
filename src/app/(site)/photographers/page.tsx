import Link from "next/link";
import type { Metadata } from "next";
import { Avatar, SectionHeading } from "@/components/bits";
import { getPhotographers } from "@/lib/data";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Photographer Stories",
  description:
    "Meet the photographers behind the camera — their neighbourhoods, their stories and what photography means to them.",
};

export default async function PhotographersPage() {
  const photographers = await getPhotographers();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
          Photographer stories
        </p>
        <h1 className="mt-3 text-balance text-4xl font-bold sm:text-5xl md:text-6xl">
          The people behind the lens
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Photographers who picked up a phone or a camera — often for the first time — and learned to
          tell the story of the place they call home.
        </p>
      </header>

      {photographers.length === 0 ? (
        <p className="mt-10 rounded-3xl border border-dashed border-line bg-card p-10 text-center text-ink-soft">
          Photographer profiles are on their way.
        </p>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {photographers.map((p) => (
            <Link
              key={p.id}
              href={`/photographers/${p.slug}`}
              className="group rounded-3xl border border-line bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center gap-4">
                <Avatar name={p.name} className="h-14 w-14 text-lg" />
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl font-bold text-ink">{p.name}</h2>
                  {p.area && <p className="truncate text-sm text-ink-soft">{p.area}</p>}
                </div>
              </div>
              {p.statement && (
                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink-soft">
                  “{p.statement}”
                </p>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm">
                <div className="text-ink-muted">
                  <span className="block">{p.photoCount ?? 0} photograph{(p.photoCount ?? 0) === 1 ? "" : "s"}</span>
                  {p.createdAt && <time className="mt-0.5 block text-xs">Joined {formatDateTime(p.createdAt)}</time>}
                </div>
                <span className="font-semibold text-brand transition-transform group-hover:translate-x-0.5">
                  Read their story →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
