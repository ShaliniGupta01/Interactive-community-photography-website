import type { Metadata } from "next";
import ArchiveClient from "@/components/archive-client";
import {
  getAllPhotos,
  getExhibitions,
  getPhotographers,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Digital Archive",
  description:
    "Search the A City in Frames archive — photographs, photographers and exhibitions, preserved for the long term.",
};

export default async function ArchivePage() {
  const [photos, photographers, exhibitions] = await Promise.all([
    getAllPhotos(),
    getPhotographers(),
    getExhibitions(),
  ]);

  return (
    <ArchiveClient
      photos={photos}
      photographers={photographers}
      exhibitions={exhibitions}
    />
  );
}
