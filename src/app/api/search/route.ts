import {
  getAllPhotos,
  getNeighbourhoods,
  getPhotographers,
  getThemes,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export type SearchItem = {
  type: "photograph" | "photographer" | "theme" | "neighbourhood" | "page";
  title: string;
  subtitle: string;
  href: string;
};

const PAGES: SearchItem[] = [
  { type: "page", title: "Explore the gallery", subtitle: "Browse every photograph", href: "/gallery" },
  { type: "page", title: "Photographer stories", subtitle: "Meet the residents", href: "/photographers" },
  { type: "page", title: "Our Community Through Our Eyes", subtitle: "The curated collection", href: "/collection" },
  { type: "page", title: "Community film", subtitle: "15 minutes, a whole city", href: "/film" },
  { type: "page", title: "Exhibition", subtitle: "Venue, dates & visiting", href: "/exhibition" },
  { type: "page", title: "About the project", subtitle: "What A City in Frames is", href: "/about" },
  { type: "page", title: "Get involved", subtitle: "Join the workshops", href: "/get-involved" },
  { type: "page", title: "Digital archive", subtitle: "Search everything", href: "/archive" },
];

export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") || "").toLowerCase().trim();

  const [photos, photographers, themes, neighbourhoods] = await Promise.all([
    getAllPhotos(),
    getPhotographers(),
    getThemes(),
    getNeighbourhoods(),
  ]);

  const results: SearchItem[] = [
    ...PAGES,
    ...themes.map((t): SearchItem => ({
      type: "theme",
      title: t.name,
      subtitle: t.description || "Theme",
      href: `/themes/${t.slug}`,
    })),
    ...neighbourhoods.map((n): SearchItem => ({
      type: "neighbourhood",
      title: n.name,
      subtitle: n.description || "Neighbourhood",
      href: `/explore/${n.slug}`,
    })),
    ...photographers.map((p): SearchItem => ({
      type: "photographer",
      title: p.name,
      subtitle: p.area || "Photographer",
      href: `/photographers/${p.slug}`,
    })),
    ...photos.map((p): SearchItem => ({
      type: "photograph",
      title: p.title,
      subtitle: [p.photographer?.name, p.neighbourhood?.name].filter(Boolean).join(" · ") || "Photograph",
      href: `/stories/${p.slug}`,
    })),
  ];

  if (q) {
    const filtered = results.filter((r) =>
      (r.title + " " + r.subtitle).toLowerCase().includes(q),
    );
    return Response.json({ results: filtered.slice(0, 24) });
  }

  return Response.json({ results: results.slice(0, 60) });
}
