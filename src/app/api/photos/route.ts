import { getAllPhotos } from "@/lib/data";

export const dynamic = "force-dynamic";

/**
 * Open JSON API for the digital archive — machine-readable access to the same
 * photographs that power the gallery.
 *
 * Query params: theme, neighbourhood, photographer, q, featured, curated, limit
 */
export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const theme = sp.get("theme");
  const neighbourhood = sp.get("neighbourhood");
  const photographer = sp.get("photographer");
  const q = sp.get("q")?.toLowerCase();
  const featured = sp.get("featured");
  const curated = sp.get("curated");
  const limit = Math.min(Number(sp.get("limit") || 50) || 50, 200);

  const all = await getAllPhotos();

  let list = all.filter((p) => {
    if (theme && p.theme?.slug !== theme) return false;
    if (neighbourhood && p.neighbourhood?.slug !== neighbourhood) return false;
    if (photographer && p.photographer?.slug !== photographer) return false;
    if (featured === "1" && !p.featured) return false;
    if (curated === "1" && !p.curated) return false;
    if (q) {
      const haystack = [p.title, p.story, p.workshopLocation, p.photographer?.name, p.theme?.name, p.neighbourhood?.name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  list = list.slice(0, limit);

  return Response.json(
    { count: list.length, photos: list },
    { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } },
  );
}
