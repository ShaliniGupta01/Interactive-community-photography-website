import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, MapPin, CalendarDays } from "lucide-react";
import { Avatar, PillLink, ThemeChip } from "@/components/bits";
import PhotoGrid from "@/components/photo-grid";
import ShareRow from "@/components/share-row";
import { getPhotoBySlug, getRelatedPhotos } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const photo = await getPhotoBySlug(slug);
  if (!photo) return { title: "Photograph not found" };
  const subtitle = photo.photographer
    ? `By ${photo.photographer.name}${photo.neighbourhood ? ` · ${photo.neighbourhood.name}` : ""}`
    : photo.theme?.name ?? "";
  return {
    title: photo.title,
    description: photo.story || photo.imageAlt || "A photograph from A City in Frames.",
    openGraph: {
      title: `${photo.title} — A City in Frames`,
      description: photo.story || undefined,
      type: "article",
      images: [{ url: photo.imageUrl, width: 1200, height: 900 }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function StoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const photo = await getPhotoBySlug(slug);
  if (!photo) notFound();
  const related = await getRelatedPhotos(photo, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/gallery"
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Back to the gallery
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="overflow-hidden rounded-[2rem] border border-line bg-cream">
          <img
            src={photo.imageUrl}
            alt={photo.imageAlt || photo.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="lg:py-2">
          <div className="flex flex-wrap items-center gap-2">
            <ThemeChip theme={photo.theme} />
            <span className="inline-flex items-center gap-1.5 text-sm text-ink-muted">
              <CalendarDays className="h-4 w-4" /> {photo.createdAt ? `Posted ${formatDateTime(photo.createdAt)}` : photo.year}
            </span>
          </div>

          <h1 className="mt-4 text-balance font-display text-4xl font-bold leading-tight sm:text-5xl">
            {photo.title}
          </h1>

          {photo.photographer && (
            <Link
              href={`/photographers/${photo.photographer.slug}`}
              className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-card p-4 transition-colors hover:bg-cream"
            >
              <Avatar name={photo.photographer.name} className="h-12 w-12 text-base" />
              <span>
                <span className="block font-semibold text-ink">{photo.photographer.name}</span>
                {photo.photographer.area && (
                  <span className="block text-sm text-ink-soft">
                    {photo.photographer.area}, Bradford
                  </span>
                )}
              </span>
            </Link>
          )}

          {photo.story && (
            <blockquote className="mt-6 border-l-4 border-amber pl-5 font-display text-xl font-semibold leading-relaxed text-ink sm:text-2xl">
              “{photo.story}”
            </blockquote>
          )}

          <dl className="mt-6 grid gap-3 text-sm">
            {photo.neighbourhood && (
              <div className="flex items-center gap-2 text-ink-soft">
                <MapPin className="h-4 w-4 text-brand" />
                <dt className="sr-only">Neighbourhood</dt>
                <dd>
                  <Link href={`/explore/${photo.neighbourhood.slug}`} className="font-medium text-ink hover:underline">
                    {photo.neighbourhood.name}
                  </Link>
                </dd>
              </div>
            )}
            {photo.theme && (
              <div className="flex items-center gap-2 text-ink-soft">
                <dt className="font-semibold text-ink-muted">Theme:</dt>
                <dd>
                  <Link href={`/themes/${photo.theme.slug}`} className="font-medium text-ink hover:underline">
                    {photo.theme.name}
                  </Link>
                </dd>
              </div>
            )}
            {photo.workshopLocation && (
              <div className="flex items-center gap-2 text-ink-soft">
                <dt className="font-semibold text-ink-muted">Workshop:</dt>
                <dd>{photo.workshopLocation}</dd>
              </div>
            )}
          </dl>

          <div className="mt-7 border-t border-line pt-6">
            <ShareRow title={photo.title} url={`${SITE_URL}/stories/${photo.slug}`} />
          </div>

          <div className="mt-7">
            <PillLink href="/gallery" variant="outline">
              View in the gallery <ArrowRight className="h-4 w-4" />
            </PillLink>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-16 border-t border-line pt-12">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">More from this story</h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            Photographs from the same place, theme or photographer.
          </p>
          <div className="mt-8">
            <PhotoGrid photos={related} columns="columns-2 gap-4 md:columns-4" showStory={false} />
          </div>
        </div>
      )}
    </div>
  );
}
