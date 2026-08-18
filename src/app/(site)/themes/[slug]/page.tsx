import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PillLink } from "@/components/bits";
import PhotoGrid from "@/components/photo-grid";
import { getThemeBySlug } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getThemeBySlug(slug);
  if (!data) return { title: "Theme" };
  return {
    title: data.theme.name,
    description: data.theme.description || `Photographs in the “${data.theme.name}” theme.`,
    openGraph: {
      title: `${data.theme.name} — A City in Frames`,
      description: data.theme.description || undefined,
      images: [{ url: data.photos[0]?.imageUrl ?? "/og-default.png", width: 1200, height: 900 }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function ThemePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getThemeBySlug(slug);
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href="/gallery"
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Back to the gallery
      </Link>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-brand">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: data.theme.color }} aria-hidden="true" />
            Gallery theme
          </p>
          <h1 className="mt-3 text-balance font-display text-4xl font-bold sm:text-5xl md:text-6xl">
            {data.theme.name}
          </h1>
          {data.theme.description && (
            <p className="mt-4 text-lg leading-relaxed text-ink-soft">{data.theme.description}</p>
          )}
          <p className="mt-3 text-sm font-semibold uppercase tracking-wider text-ink-muted">
            {data.photos.length} photograph{data.photos.length === 1 ? "" : "s"}
          </p>
        </div>
        <PillLink href={`/gallery?theme=${data.theme.slug}`} variant="ink" className="shrink-0">
          Open in the gallery <ArrowRight className="h-4 w-4" />
        </PillLink>
      </div>

      <div className="mt-10">
        {data.photos.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-line bg-card p-10 text-center text-ink-soft">
            No photographs in this theme yet.
          </p>
        ) : (
          <PhotoGrid photos={data.photos} />
        )}
      </div>
    </div>
  );
}
