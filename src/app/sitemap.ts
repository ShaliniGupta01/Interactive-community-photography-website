import type { MetadataRoute } from "next";
import {
  getAllPhotos,
  getNeighbourhoods,
  getPhotographers,
  getThemes,
} from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/gallery",
    "/explore",
    "/photographers",
    "/collection",
    "/film",
    "/exhibition",
    "/about",
    "/get-involved",
    "/archive",
    "/shop",
    "/commissions",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  try {
    const [photos, photographers, themes, neighbourhoods] = await Promise.all([
      getAllPhotos(),
      getPhotographers(),
      getThemes(),
      getNeighbourhoods(),
    ]);

    const dynamic: MetadataRoute.Sitemap = [
      ...photos.map((p) => ({
        url: `${SITE_URL}/stories/${p.slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
      ...photographers.map((p) => ({
        url: `${SITE_URL}/photographers/${p.slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
      ...themes.map((t) => ({
        url: `${SITE_URL}/themes/${t.slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
      ...neighbourhoods.map((n) => ({
        url: `${SITE_URL}/explore/${n.slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
    ];

    return [...staticRoutes, ...dynamic];
  } catch {
    // Database not reachable at build time — return static routes only.
    return staticRoutes;
  }
}
