import type { Metadata } from "next";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { SectionHeading } from "@/components/bits";
import PhotoGrid from "@/components/photo-grid";
import { getExhibitions, getFeaturedPhotos } from "@/lib/data";
import { cn, formatDateRange } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Exhibition",
  description:
    "Current and upcoming exhibition dates for A City in Frames — venue, opening times and how to visit.",
};

const STATUS_STYLES: Record<string, string> = {
  current: "bg-brand text-white",
  upcoming: "bg-amber text-ink",
  past: "bg-line text-ink-muted",
};

export default async function ExhibitionPage() {
  const [exhibitions, selected] = await Promise.all([getExhibitions(), getFeaturedPhotos()]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Public exhibition</p>
        <h1 className="mt-3 text-balance text-4xl font-bold sm:text-5xl md:text-6xl">
          See the city through new eyes
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          The photographs come off the screen and onto the walls. Find out where to see the work in
          person — and what&apos;s coming next.
        </p>
      </header>

      <div className="mt-12 grid gap-6">
        {exhibitions.length === 0 && (
          <p className="rounded-3xl border border-dashed border-line bg-card p-10 text-center text-ink-soft">
            Exhibition dates are being confirmed — check back soon.
          </p>
        )}

        {exhibitions.map((e) => (
          <article
            key={e.id}
            className="grid overflow-hidden rounded-[2rem] border border-line bg-card md:grid-cols-[1.2fr_1fr]"
          >
            <div className="p-8 sm:p-10">
              <span
                className={cn(
                  "inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider",
                  STATUS_STYLES[e.status] ?? STATUS_STYLES.past,
                )}
              >
                {e.status === "past" ? "Past" : e.status === "current" ? "Now showing" : "Upcoming"}
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold text-ink sm:text-4xl">
                {e.title}
              </h2>
              {e.description && (
                <p className="mt-3 max-w-xl leading-relaxed text-ink-soft">{e.description}</p>
              )}

              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                {(e.startDate || e.endDate) && (
                  <div className="flex items-start gap-3">
                    <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                        Dates
                      </dt>
                      <dd className="font-medium text-ink">
                        {formatDateRange(e.startDate, e.endDate) || "Dates to be announced"}
                      </dd>
                    </div>
                  </div>
                )}
                {e.venue && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                        Venue
                      </dt>
                      <dd className="font-medium text-ink">
                        {e.venue}
                        {e.address ? `, ${e.address}` : ""}
                      </dd>
                    </div>
                  </div>
                )}
                {e.openingTimes && (
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                        Opening times
                      </dt>
                      <dd className="font-medium text-ink">{e.openingTimes}</dd>
                    </div>
                  </div>
                )}
              </dl>

              {e.info && (
                <div className="mt-6 rounded-2xl bg-cream/60 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Attending
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{e.info}</p>
                </div>
              )}
            </div>
            {e.featuredImageUrl && (
              <div className="min-h-64 bg-cream md:min-h-full">
                <img
                  src={e.featuredImageUrl}
                  alt={e.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </article>
        ))}
      </div>

      {selected.length > 0 && (
        <div className="mt-16 border-t border-line pt-12">
          <SectionHeading
            eyebrow="From the walls"
            title="Selected exhibition photographs"
            intro="A glimpse of the work that participants chose to display."
          />
          <div className="mt-8">
            <PhotoGrid photos={selected.slice(0, 12)} />
          </div>
        </div>
      )}
    </div>
  );
}
