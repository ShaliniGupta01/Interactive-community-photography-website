import type { Metadata } from "next";
import GalleryClient from "@/components/gallery-client";
import {
  getAllPhotos,
  getNeighbourhoods,
  getPhotographers,
  getThemes,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore the Gallery",
  description:
    "Browse photographs by community photographers — filter by neighbourhood, theme or photographer and read the stories behind each image.",
};

function firstString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const [photos, themes, neighbourhoods, photographers] = await Promise.all([
    getAllPhotos(),
    getThemes(),
    getNeighbourhoods(),
    getPhotographers(),
  ]);

  return (
    <GalleryClient
      photos={photos}
      themes={themes}
      neighbourhoods={neighbourhoods}
      photographers={photographers}
      initial={{
        theme: firstString(sp.theme),
        neighbourhood: firstString(sp.neighbourhood),
        photographer: firstString(sp.photographer),
        q: firstString(sp.q),
        photo: firstString(sp.photo),
      }}
    />
  );
}
