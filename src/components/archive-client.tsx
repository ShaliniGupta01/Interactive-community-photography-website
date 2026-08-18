"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SearchX } from "lucide-react";
import { Avatar, PillLink } from "@/components/bits";
import PhotoGrid from "@/components/photo-grid";
import type { ExhibitionDTO, PhotoDTO, PhotographerDTO } from "@/lib/types";
import { formatDateRange } from "@/lib/utils";

function matches(query: string, haystack: Array<string | null | undefined>): boolean {
  return haystack.some((h) => (h ?? "").toLowerCase().includes(query));
}

export default function ArchiveClient({
  photos,
  photographers,
  exhibitions,
}: {
  photos: PhotoDTO[];
  photographers: PhotographerDTO[];
  exhibitions: ExhibitionDTO[];
}) {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();

  const matchedPhotos = useMemo(
    () =>
      query
        ? photos.filter((p) =>
            matches(query, [
              p.title,
              p.story,
              p.workshopLocation,
              p.imageAlt,
              p.photographer?.name,
              p.theme?.name,
              p.neighbourhood?.name,
            ]),
          )
        : [],
    [photos, query],
  );

  const matchedPhotographers = useMemo(
    () =>
      query
        ? photographers.filter((p) => matches(query, [p.name, p.area, p.statement, p.bio]))
        : [],
    [photographers, query],
  );

  const matchedExhibitions = useMemo(
    () =>
      query
        ? exhibitions.filter((e) =>
            matches(query, [e.title, e.venue, e.address, e.description]),
          )
        : [],
    [exhibitions, query],
  );

  const hasQuery = query.length > 0;
  const total = matchedPhotos.length + matchedPhotographers.length + matchedExhibitions.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Digital archive</p>
        <h1 className="mt-3 text-balance text-4xl font-bold sm:text-5xl md:text-6xl">
          The city&apos;s memory, kept safe
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Every photograph and story is preserved here for the long term — searchable by title,
          person, place or theme.
        </p>
      </header>

      <div className="relative mt-8 max-w-2xl">
        <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search the archive — try a name, a street, a theme…"
          aria-label="Search the archive"
          className="w-full rounded-full border border-line bg-card py-4 pl-14 pr-5 text-base text-ink placeholder:text-ink-muted focus:border-brand"
        />
      </div>

      {!hasQuery ? (
        <div className="mt-12">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { href: "/gallery", label: "All photographs", n: photos.length },
              { href: "/photographers", label: "Photographers", n: photographers.length },
              { href: "/exhibition", label: "Exhibitions", n: exhibitions.length },
            ].map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="rounded-3xl border border-line bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <p className="font-display text-4xl font-bold text-ink">{c.n}</p>
                <p className="mt-1 font-semibold text-ink-soft">{c.label}</p>
              </Link>
            ))}
          </div>

          <div className="mt-14">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-2xl font-bold">A sample from the archive</h2>
              <PillLink href="/gallery" variant="outline" className="px-4 py-2 text-xs">
                Open the full gallery
              </PillLink>
            </div>
            <div className="mt-6">
              <PhotoGrid photos={photos.slice(0, 9)} />
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-10">
          <p className="text-sm text-ink-muted">
            <span className="font-bold text-ink">{total}</span> result{total === 1 ? "" : "s"} for
            “{q.trim()}”
          </p>

          {total === 0 ? (
            <div className="mt-6 grid place-items-center rounded-3xl border border-dashed border-line bg-card py-20 text-center">
              <SearchX className="h-8 w-8 text-ink-muted" />
              <p className="mt-3 font-display text-2xl font-bold">Nothing found</p>
              <p className="mt-1 max-w-sm text-ink-soft">
                Try a different word, a neighbourhood, or a photographer&apos;s name.
              </p>
            </div>
          ) : (
            <div className="mt-8 space-y-12">
              {matchedPhotos.length > 0 && (
                <section>
                  <h2 className="font-display text-2xl font-bold">
                    Photographs{" "}
                    <span className="text-ink-muted">({matchedPhotos.length})</span>
                  </h2>
                  <div className="mt-5">
                    <PhotoGrid photos={matchedPhotos} />
                  </div>
                </section>
              )}

              {matchedPhotographers.length > 0 && (
                <section>
                  <h2 className="font-display text-2xl font-bold">
                    Photographers{" "}
                    <span className="text-ink-muted">({matchedPhotographers.length})</span>
                  </h2>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {matchedPhotographers.map((p) => (
                      <Link
                        key={p.id}
                        href={`/photographers/${p.slug}`}
                        className="flex items-center gap-4 rounded-3xl border border-line bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                      >
                        <Avatar name={p.name} className="h-12 w-12" />
                        <span>
                          <span className="block font-display text-lg font-bold">{p.name}</span>
                          {p.area && <span className="text-sm text-ink-soft">{p.area}</span>}
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {matchedExhibitions.length > 0 && (
                <section>
                  <h2 className="font-display text-2xl font-bold">
                    Exhibitions{" "}
                    <span className="text-ink-muted">({matchedExhibitions.length})</span>
                  </h2>
                  <div className="mt-5 grid gap-4">
                    {matchedExhibitions.map((e) => (
                      <Link
                        key={e.id}
                        href="/exhibition"
                        className="rounded-3xl border border-line bg-card p-6 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                      >
                        <p className="text-xs font-bold uppercase tracking-wider text-brand">
                          {e.status === "past" ? "Past" : e.status === "current" ? "Now showing" : "Upcoming"}
                        </p>
                        <h3 className="mt-1 font-display text-xl font-bold">{e.title}</h3>
                        <p className="mt-1 text-sm text-ink-soft">
                          {e.venue}
                          {e.startDate || e.endDate
                            ? ` · ${formatDateRange(e.startDate, e.endDate)}`
                            : ""}
                        </p>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
