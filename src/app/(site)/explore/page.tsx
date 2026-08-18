import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { getAllPhotos, getNeighbourhoods } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore the Archive",
  description:
    "Browse A City in Frames by neighbourhood — a collective portrait of every corner of the world we document.",
};

export default async function ExploreIndexPage() {
  const [neighbourhoods, photos] = await Promise.all([getNeighbourhoods(), getAllPhotos()]);

  const counts = new Map<number, number>();
  for (const p of photos) {
    if (p.neighbourhoodId) counts.set(p.neighbourhoodId, (counts.get(p.neighbourhoodId) ?? 0) + 1);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Explore the archive</p>
        <h1 className="mt-3 text-balance text-4xl font-bold sm:text-5xl md:text-6xl">
          A portrait of every neighbourhood
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Pick an area to see the photographs residents captured there — the streets, people and
          moments that make each corner of the world feel like home.
        </p>
      </header>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {neighbourhoods.map((area) => {
          const n = counts.get(area.id) ?? 0;
          return (
            <Link
              key={area.id}
              href={`/explore/${area.slug}`}
              className="group rounded-3xl border border-line bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-soft text-brand-deep">
                  <MapPin className="h-5 w-5" />
                </span>
                <ArrowRight className="h-5 w-5 text-ink-muted transition-transform group-hover:translate-x-1" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-ink">{area.name}</h2>
              {area.description && (
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                  {area.description}
                </p>
              )}
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                {n} photograph{n === 1 ? "" : "s"}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
