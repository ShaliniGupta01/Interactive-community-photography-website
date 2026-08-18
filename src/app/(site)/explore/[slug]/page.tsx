import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PillLink } from "@/components/bits";
import PhotoGrid from "@/components/photo-grid";
import { getNeighbourhoodBySlug } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getNeighbourhoodBySlug(slug);
  if (!data) return { title: "Neighbourhood" };
  return {
    title: data.neighbourhood.name,
    description:
      data.neighbourhood.description ||
      `Photographs from ${data.neighbourhood.name}, Bradford.`,
    openGraph: {
      title: `${data.neighbourhood.name} — A City in Frames`,
      description: data.neighbourhood.description || undefined,
      images: [{ url: data.photos[0]?.imageUrl ?? "/og-default.png", width: 1200, height: 900 }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function ExploreNeighbourhoodPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getNeighbourhoodBySlug(slug);
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href="/explore"
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> All neighbourhoods
      </Link>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
            Neighbourhood
          </p>
          <h1 className="mt-3 text-balance font-display text-4xl font-bold sm:text-5xl md:text-6xl">
            {data.neighbourhood.name}
          </h1>
          {data.neighbourhood.description && (
            <p className="mt-4 text-lg leading-relaxed text-ink-soft">
              {data.neighbourhood.description}
            </p>
          )}
          <p className="mt-3 text-sm font-semibold uppercase tracking-wider text-ink-muted">
            {data.photos.length} photograph{data.photos.length === 1 ? "" : "s"}
          </p>
        </div>
        <PillLink
          href={`/gallery?neighbourhood=${data.neighbourhood.slug}`}
          variant="ink"
          className="shrink-0"
        >
          Open in the gallery <ArrowRight className="h-4 w-4" />
        </PillLink>
      </div>

      <div className="mt-10">
        {data.photos.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-line bg-card p-10 text-center text-ink-soft">
            No photographs from this neighbourhood yet — check back soon.
          </p>
        ) : (
          <PhotoGrid photos={data.photos} />
        )}
      </div>
    </div>
  );
}
