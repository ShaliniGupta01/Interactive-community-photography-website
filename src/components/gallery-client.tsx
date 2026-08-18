"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ThemeChip } from "@/components/bits";
import Lightbox from "@/components/lightbox";
import type {
  NeighbourhoodDTO,
  PhotoDTO,
  PhotographerDTO,
  ThemeDTO,
} from "@/lib/types";
import { cn } from "@/lib/utils";

type Filters = {
  theme: string;
  neighbourhood: string;
  photographer: string;
  q: string;
  sort: "featured" | "newest" | "oldest" | "az";
};

export default function GalleryClient({
  photos,
  themes,
  neighbourhoods,
  photographers,
  initial,
}: {
  photos: PhotoDTO[];
  themes: ThemeDTO[];
  neighbourhoods: NeighbourhoodDTO[];
  photographers: PhotographerDTO[];
  initial: { theme: string; neighbourhood: string; photographer: string; q: string; photo: string };
}) {
  const [filters, setFilters] = useState<Filters>({
    theme: initial.theme,
    neighbourhood: initial.neighbourhood,
    photographer: initial.photographer,
    q: initial.q,
    sort: "featured",
  });
  const [lightbox, setLightbox] = useState<{ list: PhotoDTO[]; index: number } | null>(null);

  // Deep link: open a shared photograph once on first load.
  useEffect(() => {
    if (!initial.photo) return;
    const idx = photos.findIndex((p) => p.slug === initial.photo);
    if (idx >= 0) setLightbox({ list: photos, index: idx });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial.photo]);

  // Keep the filtered view shareable — sync filters into the URL without a re-render.
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.theme) params.set("theme", filters.theme);
    if (filters.neighbourhood) params.set("neighbourhood", filters.neighbourhood);
    if (filters.photographer) params.set("photographer", filters.photographer);
    if (filters.q) params.set("q", filters.q);
    const qs = params.toString();
    const url = qs ? `/gallery?${qs}` : "/gallery";
    window.history.replaceState(null, "", url);
  }, [filters]);

  const set = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    setFilters((f) => ({ ...f, [key]: value }));

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    let list = photos.filter((p) => {
      if (filters.theme && p.theme?.slug !== filters.theme) return false;
      if (filters.neighbourhood && p.neighbourhood?.slug !== filters.neighbourhood) return false;
      if (filters.photographer && p.photographer?.slug !== filters.photographer) return false;
      if (q) {
        const haystack = [
          p.title,
          p.story,
          p.workshopLocation,
          p.photographer?.name,
          p.theme?.name,
          p.neighbourhood?.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    list = [...list];
    switch (filters.sort) {
      case "featured":
        list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.year - b.year);
        break;
      case "newest":
        list.sort((a, b) => b.year - a.year);
        break;
      case "oldest":
        list.sort((a, b) => a.year - b.year);
        break;
      case "az":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }
    return list;
  }, [photos, filters]);

  const hasActiveFilters =
    filters.theme || filters.neighbourhood || filters.photographer || filters.q.trim();

  function openAt(index: number) {
    setLightbox({ list: filtered, index });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Explore the gallery</p>
        <h1 className="mt-3 text-balance text-4xl font-bold sm:text-5xl md:text-6xl">
          Bradford, frame by frame
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          A living portrait of the city. Filter by neighbourhood, theme or photographer — then click
          any photograph to read its story.
        </p>
      </header>

      {/* ------------------------------ filters ----------------------------- */}
      <div className="sticky top-16 z-30 -mx-4 mt-8 border-y border-line bg-paper/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex w-full flex-col gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={filters.q}
                onChange={(e) => set("q", e.target.value)}
                placeholder="Search titles, stories, people, places…"
                aria-label="Search photographs"
                className="w-full rounded-full border border-line bg-card py-3 pl-11 pr-4 text-sm text-ink placeholder:text-ink-muted focus:border-brand"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by theme">
              <span className="mr-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-muted">
                <SlidersHorizontal className="h-3.5 w-3.5" /> Theme
              </span>
              <FilterChip active={!filters.theme} onClick={() => set("theme", "")}>
                All
              </FilterChip>
              {themes.map((t) => (
                <FilterChip
                  key={t.id}
                  active={filters.theme === t.slug}
                  onClick={() => set("theme", filters.theme === t.slug ? "" : t.slug)}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.color }} aria-hidden="true" />
                  {t.name}
                </FilterChip>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <SelectField
                label="Neighbourhood"
                value={filters.neighbourhood}
                onChange={(v) => set("neighbourhood", v)}
                options={[
                  { value: "", label: "All neighbourhoods" },
                  ...neighbourhoods.map((n) => ({ value: n.slug, label: n.name })),
                ]}
              />
              <SelectField
                label="Photographer"
                value={filters.photographer}
                onChange={(v) => set("photographer", v)}
                options={[
                  { value: "", label: "All photographers" },
                  ...photographers.map((p) => ({ value: p.slug, label: p.name })),
                ]}
              />
              <SelectField
                label="Sort"
                value={filters.sort}
                onChange={(v) => set("sort", v as Filters["sort"])}
                options={[
                  { value: "featured", label: "Featured first" },
                  { value: "newest", label: "Newest first" },
                  { value: "oldest", label: "Oldest first" },
                  { value: "az", label: "Title A–Z" },
                ]}
              />
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-sm">
          <p className="text-ink-muted">
            <span className="font-bold text-ink">{filtered.length}</span> photograph
            {filtered.length === 1 ? "" : "s"}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() =>
                setFilters({ theme: "", neighbourhood: "", photographer: "", q: "", sort: filters.sort })
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-cream"
            >
              <X className="h-3.5 w-3.5" /> Clear filters
            </button>
          )}
        </div>
      </div>

      {/* ------------------------------- grid ------------------------------- */}
      {filtered.length === 0 ? (
        <div className="grid place-items-center rounded-3xl border border-dashed border-line bg-card py-24 text-center">
          <div className="max-w-sm px-6">
            <p className="font-display text-2xl font-bold">No photographs found</p>
            <p className="mt-2 text-ink-soft">
              Try a different search, or clear your filters to see everything again.
            </p>
            <button
              type="button"
              onClick={() =>
                setFilters({ theme: "", neighbourhood: "", photographer: "", q: "", sort: filters.sort })
              }
              className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
            >
              Clear filters
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-10 columns-2 gap-4 md:columns-3 xl:columns-4">
          {filtered.map((p, i) => (
            <a
              key={p.id}
              href={`/gallery?photo=${p.slug}`}
              onClick={(e) => {
                e.preventDefault();
                openAt(i);
              }}
              className="group mb-5 block break-inside-avoid"
            >
              <figure>
                <div className="overflow-hidden rounded-2xl border border-line bg-cream">
                  <img
                    src={p.imageUrl}
                    alt={p.imageAlt || p.title}
                    loading="lazy"
                    className="w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <ThemeChip theme={p.theme} />
                    <span className="text-xs text-ink-muted">{p.year}</span>
                  </div>
                  <h2 className="mt-2 font-display text-lg font-bold leading-snug text-ink">
                    {p.title}
                  </h2>
                  {p.photographer && (
                    <p className="mt-0.5 text-sm text-ink-soft">by {p.photographer.name}</p>
                  )}
                  {p.story && (
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                      {p.story}
                    </p>
                  )}
                </figcaption>
              </figure>
            </a>
          ))}
        </div>
      )}

      {lightbox && (
        <Lightbox
          photos={lightbox.list}
          index={lightbox.index}
          onClose={() => setLightbox(null)}
          onNavigate={(i) => setLightbox({ list: lightbox.list, index: i })}
        />
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors",
        active
          ? "border-ink bg-ink text-paper"
          : "border-line bg-card text-ink-soft hover:border-ink/30 hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-muted">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-line bg-card px-3 py-2.5 text-sm text-ink focus:border-brand"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
