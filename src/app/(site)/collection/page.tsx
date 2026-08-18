import type { Metadata } from "next";
import { PillLink } from "@/components/bits";
import PhotoGrid from "@/components/photo-grid";
import { getCuratedPhotos, getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Community Collection",
  description:
    "A curated collection of photographs that best represents A City in Frames — a global community seen through the eyes of its people.",
  openGraph: {
    title: "Community Collection — A City in Frames",
    description:
      "Every community has a story. Every resident has a perspective. Every place deserves to be seen through the eyes of its people.",
    images: [{ url: "/og-default.png", width: 1200, height: 630 }],
  },
};

export default async function CollectionPage() {
  const [photos, settings] = await Promise.all([getCuratedPhotos(), getSettings()]);

  const campaign =
    settings.campaign_message ||
    "Every community has a story. Every resident has a perspective. Every place deserves to be seen through the eyes of its people.";

  return (
    <>
      <section className="border-b border-line bg-ink text-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber">
            A curated collection
          </p>
          <h1 className="mt-4 max-w-4xl text-balance text-4xl font-bold sm:text-5xl md:text-6xl">
            Our Community Through Our Eyes
          </h1>
          <p className="mt-6 max-w-2xl font-display text-2xl font-semibold leading-snug text-paper/90">
            “{campaign}”
          </p>
          <p className="mt-6 max-w-2xl text-paper/70">
            A hand-picked selection of photographs that best represents the project&apos;s central
            message — the pieces the team and participants felt most capture what it means to live,
            belong and notice the world around us.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        {photos.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-line bg-card p-12 text-center">
            <p className="font-display text-2xl font-bold">The collection is being curated</p>
            <p className="mx-auto mt-2 max-w-md text-ink-soft">
              The team is choosing the final selection right now — check back soon.
            </p>
            <div className="mt-6">
              <PillLink href="/gallery">Browse the full gallery</PillLink>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                {photos.length} selected photograph{photos.length === 1 ? "" : "s"}
              </h2>
              <PillLink href="/gallery" variant="outline">
                Explore the full gallery
              </PillLink>
            </div>
            <div className="mt-6">
              <PhotoGrid photos={photos} />
            </div>
          </>
        )}
      </div>
    </>
  );
}
