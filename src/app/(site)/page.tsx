import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Camera,
  Footprints,
  Images,
  MapPin,
  Play,
} from "lucide-react";
import { Avatar, PillLink, SectionHeading, ThemeChip } from "@/components/bits";
import Mosaic from "@/components/mosaic";
import FilmPlayer from "@/components/film-player";
import AdSenseAd from "@/components/adsense-ad";
import {
  getAllPhotos,
  getExhibitions,
  getNeighbourhoods,
  getSettings,
  getStats,
  getThemes,
} from "@/lib/data";
import { formatDateRange } from "@/lib/utils";

export const dynamic = "force-dynamic";

const MARQUEE_WORDS = [
  "People",
  "Places",
  "Identity",
  "Community",
  "Everyday Life",
  "Culture",
  "Memory",
  "Belonging",
];

export default async function HomePage() {
  const [photos, themes, stats, settings, exhibitions, neighbourhoods] = await Promise.all([
    getAllPhotos(),
    getThemes(),
    getStats(),
    getSettings(),
    getExhibitions(),
    getNeighbourhoods(),
  ]);

  const featured = photos.filter((p) => p.featured);
  const curated = photos.filter((p) => p.curated);
  const recentPhotos = [...photos].sort((a, b) => {
    const at = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bt = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bt - at;
  });
  const mosaicPhotos = recentPhotos.length >= 6 ? recentPhotos.slice(0, 12) : featured.length >= 6 ? featured : recentPhotos.slice(0, 10);
  const storyPhotos = (curated.length >= 3 ? curated : featured.slice(0, 3)).slice(0, 3);

  const nextExhibition =
    exhibitions.find((e) => e.status === "current") ??
    exhibitions.find((e) => e.status === "upcoming") ??
    exhibitions[exhibitions.length - 1];

  const themeCounts = new Map<number, number>();
  for (const p of photos) if (p.themeId) themeCounts.set(p.themeId, (themeCounts.get(p.themeId) ?? 0) + 1);

  const areaCounts = new Map<number, number>();
  for (const p of photos) if (p.neighbourhoodId) areaCounts.set(p.neighbourhoodId, (areaCounts.get(p.neighbourhoodId) ?? 0) + 1);

  return (
    <>
      {/* ------------------------------ Hero ------------------------------ */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-amber/30 blur-3xl" />
          <div className="absolute right-0 top-16 h-80 w-80 rounded-full bg-brand/20 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-teal/20 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-14 sm:px-6 sm:pt-20">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-brand">
              <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
              A City in Frames · Community archive
            </p>
            <h1 className="mt-6 text-balance text-5xl font-bold leading-[0.98] sm:text-6xl md:text-7xl">
              Eyes <span className="text-brand">Across the World</span>
            </h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-ink-soft sm:text-xl">
              A collective visual record of everyday life, created by the people who live it. Explore
              their photographs, discover the stories behind the images — and see the world through
              the eyes of its residents.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <PillLink href="/gallery" variant="amber">
                Explore the gallery <ArrowRight className="h-4 w-4" />
              </PillLink>
              <PillLink href="/film" variant="outline">
                <Play className="h-4 w-4" /> Watch the film
              </PillLink>
            </div>

            <dl className="mt-12 grid max-w-2xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
              {[
                { label: "Photographs", value: stats.photos },
                { label: "Photographers", value: stats.photographers },
                { label: "Neighbourhoods", value: stats.neighbourhoods },
                { label: "Themes", value: stats.themes },
              ].map((s) => (
                <div key={s.label} className="bg-card px-4 py-4">
                  <dt className="order-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    {s.label}
                  </dt>
                  <dd className="font-display text-3xl font-bold text-ink">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* marquee */}
        <div className="relative overflow-hidden border-y border-ink bg-ink py-3">
          <div className="marquee-track animate-marquee flex w-max items-center gap-8 whitespace-nowrap pr-8">
            {[...MARQUEE_WORDS, ...MARQUEE_WORDS].map((w, i) => (
              <span
                key={i}
                className="flex items-center gap-8 font-display text-2xl font-bold uppercase tracking-tight"
                style={{ color: ["var(--color-amber)", "var(--color-brand)", "var(--color-teal)"][i % 3] }}
              >
                {w}
                <span className="text-paper/30">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------- Mosaic ----------------------------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="The gallery"
            title="Fresh from the community"
            intro="An ever-changing window onto everyday life — every photograph shared by a photographer from around the world."
          />
          <PillLink href="/gallery" variant="ink" className="mb-1">
            View the full gallery <ArrowRight className="h-4 w-4" />
          </PillLink>
        </div>
        <div className="mt-8">
          <Mosaic photos={mosaicPhotos.slice(0, 12)} />
        </div>
      </section>

      {/* ----------------------------- The idea ---------------------------- */}
      <section className="border-y border-ink bg-ink text-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <SectionHeading
            eyebrow="About the project"
            title="Every place has a story"
            intro="A City in Frames invites people from every corner of the world to photograph the places, people and moments that shape everyday life."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Camera,
                title: "Free workshops",
                text: "Practical, hands-on sessions where residents learn the craft of photography — framing, light, people and place.",
              },
              {
                icon: Footprints,
                title: "Guided photo-walks",
                text: "Small groups explore their neighbourhoods together, camera in hand, discovering the familiar with fresh eyes.",
              },
              {
                icon: Images,
                title: "Curation & exhibition",
                text: "Participants choose their strongest work together, building a public exhibition and a lasting online archive.",
              },
            ].map((step) => (
              <div key={step.title} className="rounded-3xl border border-paper/15 bg-paper/5 p-7">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber text-ink">
                  <step.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-bold">{step.title}</h3>
                <p className="mt-3 text-paper/75">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------- Explore themes ------------------------ */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading
          eyebrow="Explore the archive"
          title="Browse by theme"
          intro="Discover the stories that matter across communities, cities and countries."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((theme) => {
            const n = themeCounts.get(theme.id) ?? 0;
            return (
              <Link
                key={theme.id}
                href={`/themes/${theme.slug}`}
                className="group flex items-start gap-4 rounded-3xl border border-line bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <span
                  className="mt-1 h-4 w-4 shrink-0 rounded-full"
                  style={{ backgroundColor: theme.color }}
                  aria-hidden="true"
                />
                <span>
                  <span className="flex items-center gap-2 font-display text-xl font-bold text-ink">
                    {theme.name}
                    <ArrowRight className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-1" />
                  </span>
                  <span className="mt-1.5 block text-sm text-ink-soft">{theme.description}</span>
                  <span className="mt-2 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    {n} photograph{n === 1 ? "" : "s"}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ------------------------- Neighbourhoods --------------------------- */}
      <section className="border-t border-line bg-cream/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="The neighbourhoods"
              title="Explore communities, place by place"
              intro="From city streets to rural corners — a collective portrait of everyday life across the world."
            />
            <PillLink href="/explore" variant="outline" className="mb-1">
              All neighbourhoods <ArrowRight className="h-4 w-4" />
            </PillLink>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {neighbourhoods.map((area) => {
              const n = areaCounts.get(area.id) ?? 0;
              return (
                <Link
                  key={area.id}
                  href={`/explore/${area.slug}`}
                  className="group rounded-2xl border border-line bg-card p-5 transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg font-bold text-ink">{area.name}</span>
                    <ArrowRight className="h-4 w-4 text-ink-muted transition-transform group-hover:translate-x-1" />
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{area.description}</p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    {n} photograph{n === 1 ? "" : "s"}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ------------------------- Collection teaser ------------------------ */}
      <section className="border-y border-line bg-cream/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow="Community collection"
                title="The global campaign collection"
                intro="A hand-picked set of photographs that captures what the project is about: every community has a story, every person has a perspective, and every place deserves to be seen through the eyes of those who live it."
              />
              <div className="mt-6">
                <PillLink href="/collection" variant="brand">
                  See the collection <ArrowRight className="h-4 w-4" />
                </PillLink>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {curated.slice(0, 6).map((p, i) => (
                <Link
                  key={p.id}
                  href={`/stories/${p.slug}`}
                  className={`overflow-hidden rounded-2xl border border-line ${i % 3 === 0 ? "col-span-2 row-span-2" : ""}`}
                >
                  <img
                    src={p.imageUrl}
                    alt={p.imageAlt || p.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------- Featured stories ----------------------- */}
      {storyPhotos.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <SectionHeading
            eyebrow="Featured stories"
            title="The moments that stay with us"
            intro="Behind every frame is a person, a place and a reason to remember it. A few of the stories shared by contributors from around the world."
          />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {storyPhotos.map((p) => (
              <Link
                key={p.id}
                href={`/stories/${p.slug}`}
                className="group overflow-hidden rounded-3xl border border-line bg-card transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="aspect-4/3 overflow-hidden">
                  <img
                    src={p.imageUrl}
                    alt={p.imageAlt || p.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between gap-2">
                    <ThemeChip theme={p.theme} />
                    <span className="text-xs text-ink-muted">{p.year}</span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-bold text-ink">{p.title}</h3>
                  {p.photographer && (
                    <p className="mt-1 flex items-center gap-2 text-sm text-ink-soft">
                      <Avatar name={p.photographer.name} className="h-6 w-6 text-[10px]" />
                      {p.photographer.name}
                    </p>
                  )}
                  {p.story && (
                    <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-ink-soft">{p.story}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ----------------------------- The film ---------------------------- */}
      <section className="border-y border-ink bg-ink text-paper">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Community film"
              title="Fifteen minutes, a world of stories"
              intro="Our community documentary follows the workshops, the photo-walks and the people behind the pictures — from first frame to the exhibition wall, across communities near and far."
            />
            <div className="mt-6 flex flex-wrap gap-3">
              <PillLink href="/film" variant="amber">
                <Play className="h-4 w-4" /> Watch the film
              </PillLink>
              <PillLink href="/about" variant="outline" className="border-paper/30 text-paper hover:border-paper hover:bg-paper hover:text-ink">
                About the project
              </PillLink>
            </div>
          </div>
          <FilmPlayer
            compact
            videoUrl={settings.documentary_url}
            poster={settings.documentary_poster || curated[0]?.imageUrl || mosaicPhotos[0]?.imageUrl || ""}
          />
        </div>
      </section>

      {/* --------------------------- Exhibition ---------------------------- */}
      {nextExhibition && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="grid items-center gap-10 rounded-4xl border border-line bg-card p-8 sm:p-12 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <SectionHeading
                eyebrow="Public exhibition"
                title={nextExhibition.title || "Global community exhibition"}
                intro={nextExhibition.description || "See the photographs in person and meet the people behind them from communities across the world."}
              />
              <dl className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 h-5 w-5 text-brand" />
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">Dates</dt>
                    <dd className="font-medium text-ink">
                      {formatDateRange(nextExhibition.startDate, nextExhibition.endDate) ||
                        "Dates to be announced"}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 text-brand" />
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">Venue</dt>
                    <dd className="font-medium text-ink">
                      {nextExhibition.venue}
                      {nextExhibition.address ? `, ${nextExhibition.address}` : ""}
                    </dd>
                  </div>
                </div>
              </dl>
              <div className="mt-8">
                <PillLink href="/exhibition" variant="ink">
                  Plan your visit <ArrowRight className="h-4 w-4" />
                </PillLink>
              </div>
            </div>
            {nextExhibition.featuredImageUrl && (
              <div className="aspect-4/3 overflow-hidden rounded-3xl border border-line">
                <img
                  src={nextExhibition.featuredImageUrl}
                  alt={nextExhibition.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>
        </section>
      )}

      <AdSenseAd slot={process.env.NEXT_PUBLIC_ADSENSE_HOME_SLOT} />

      {/* -------------------------- Get involved --------------------------- */}
      <section className="border-t border-line bg-brand text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <h2 className="text-balance text-3xl font-bold sm:text-4xl">Want to be part of it?</h2>
              <p className="mt-3 max-w-xl text-white/85">
                Workshops are free and open to everyone across Bradford — no camera or experience
                needed, just curiosity about the place you call home.
              </p>
            </div>
            <PillLink href="/get-involved" variant="ink" className="shrink-0 bg-white text-brand hover:bg-ink hover:text-white">
              Get involved <ArrowRight className="h-4 w-4" />
            </PillLink>
          </div>
        </div>
      </section>
    </>
  );
}
