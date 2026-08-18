import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { Avatar, SectionHeading } from "@/components/bits";
import PhotoGrid from "@/components/photo-grid";
import EnquiryForm from "@/components/enquiry-form";
import { getPhotographerBySlug } from "@/lib/data";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const photographer = await getPhotographerBySlug(slug);
  if (!photographer) return { title: "Photographer" };
  return {
    title: photographer.name,
    description: photographer.statement || `Photographs and stories by ${photographer.name}`,
  };
}

export default async function PhotographerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const photographer = await getPhotographerBySlug(slug);
  if (!photographer) notFound();

  const locationText = photographer.area
    ? photographer.area.includes("India")
      ? photographer.area
      : photographer.area.includes("Uttar Pradesh")
        ? `India, ${photographer.area}`
        : `${photographer.area}, India`
    : "India";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href="/photographers"
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> All photographers
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="flex flex-wrap items-center gap-5">
            <Avatar name={photographer.name} className="h-20 w-20 text-2xl" />
            <div>
              {photographer.featured && (
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                  Featured photographer
                </p>
              )}
              <h1 className="mt-1 font-display text-4xl font-bold sm:text-5xl">
                {photographer.name}
              </h1>
              {photographer.area && (
                <p className="mt-2 flex items-center gap-1.5 text-ink-soft">
                  <MapPin className="h-4 w-4 text-brand" /> {locationText}
                </p>
              )}
              {photographer.createdAt && <p className="mt-2 text-sm text-ink-muted">Joined {formatDateTime(photographer.createdAt)}</p>}
            </div>
          </div>

          {photographer.statement && (
            <blockquote className="mt-8 border-l-4 border-amber pl-5 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl">
              “{photographer.statement}”
            </blockquote>
          )}

          {photographer.bio && (
            <div className="mt-8">
              <h2 className="font-display text-xl font-bold">About {photographer.name.split(" ")[0]}</h2>
              <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">{photographer.bio}</p>
            </div>
          )}

          {photographer.photographyMeaning && (
            <div className="mt-8 rounded-3xl border border-line bg-card p-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                What photography means to them
              </h2>
              <p className="mt-3 font-display text-lg font-semibold leading-snug text-ink">
                {photographer.photographyMeaning}
              </p>
            </div>
          )}
        </div>

        <aside className="lg:pt-2">
          <div className="rounded-3xl border border-line bg-cream/60 p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
              In this collection
            </h2>
            <p className="mt-2 font-display text-4xl font-bold text-ink">
              {photographer.photos.length}
            </p>
            <p className="text-sm text-ink-soft">
              photograph{photographer.photos.length === 1 ? "" : "s"} by {photographer.name}
            </p>
            <div className="mt-4 border-t border-line pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Part of
              </p>
              <p className="mt-1 text-sm font-medium text-ink">A City in Frames · India</p>
            </div>
          </div>
          <EnquiryForm kind="photographer_booking" subject={`Booking request for ${photographer.name}`} photographerId={photographer.id} />
        </aside>
      </div>

      <div className="mt-14 border-t border-line pt-12">
        <SectionHeading
          eyebrow="Their photographs"
          title="Through their eyes"
          intro={`The images ${photographer.name.split(" ")[0]} captured during the project.`}
        />
        <div className="mt-8">
          {photographer.photos.length > 0 ? (
            <PhotoGrid photos={photographer.photos} />
          ) : (
            <p className="rounded-3xl border border-dashed border-line bg-card p-10 text-center text-ink-soft">
              No photographs yet — check back soon.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
