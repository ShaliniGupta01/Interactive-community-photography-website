import type { Metadata } from "next";
import { CalendarDays, Clock, Info } from "lucide-react";
import { PillLink } from "@/components/bits";
import FilmPlayer from "@/components/film-player";
import { getCuratedPhotos, getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Community Film",
  description:
    "A 15-minute documentary following the workshops, photo-walks and people behind A City in Frames from communities around the world.",
};

const CHAPTERS = [
  {
    title: "The workshops",
    text: "Inside the free sessions where residents learn framing, light and storytelling.",
  },
  {
    title: "The photo-walks",
    text: "Small groups heading out across their neighbourhoods, camera in hand.",
  },
  {
    title: "The people",
    text: "Participants reflect on what their streets, people and places mean to them.",
  },
  {
    title: "The exhibition",
    text: "The journey from first frame to a public exhibition and a lasting archive.",
  },
];

export default async function FilmPage() {
  const [settings, curated] = await Promise.all([getSettings(), getCuratedPhotos()]);

  const videoUrl = settings.documentary_url || "";
  const isPreview = !videoUrl.trim();
  const poster =
    settings.documentary_poster || curated[0]?.imageUrl || "/og-default.png";
  const runtime = isPreview ? "Preview available now" : settings.film_runtime || "15 minutes";
  const description =
    settings.film_description ||
    "Our community documentary captures the workshops, the guided photo-walks and the people behind the pictures — from the very first frame to the exhibition wall.";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Community film</p>
        <h1 className="mt-3 text-balance text-4xl font-bold sm:text-5xl md:text-6xl">
          Fifteen minutes, a world of stories
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">{description}</p>
        <div className="mt-5 flex flex-wrap items-center gap-5 text-sm font-semibold text-ink-soft">
          <span className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4 text-brand" /> {runtime}
          </span>
          {!isPreview && (
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-brand" /> Filmed across communities
            </span>
          )}
        </div>
      </header>

      <div className="mt-10">
        <FilmPlayer videoUrl={videoUrl} poster={poster} />
        {isPreview && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber/30 bg-amber-soft px-4 py-3 text-sm text-amber-deep">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              You&apos;re watching a short project preview. The final 15-minute community
              documentary will replace it here when the edit is complete.
            </p>
          </div>
        )}
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CHAPTERS.map((c, i) => (
          <div key={c.title} className="rounded-3xl border border-line bg-card p-6">
            <p className="font-display text-3xl font-bold text-brand">0{i + 1}</p>
            <h2 className="mt-2 font-display text-xl font-bold text-ink">{c.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{c.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-3xl bg-cream/60 p-8 sm:flex-row sm:items-center">
        <p className="max-w-xl text-lg font-medium text-ink">
          Know someone whose story should be in the next film? The project is always looking for
          new voices.
        </p>
        <PillLink href="/get-involved" variant="ink" className="shrink-0">
          Get involved
        </PillLink>
      </div>
    </div>
  );
}
