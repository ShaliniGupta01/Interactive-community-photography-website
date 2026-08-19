/**
 * Plain-serialisable shapes shared between server components, server actions
 * and the client. Kept deliberately free of Drizzle internals so they can be
 * imported from "use client" modules without pulling in the DB layer.
 */

export type ThemeDTO = {
  id: number;
  name: string;
  slug: string;
  description: string;
  color: string;
};

export type NeighbourhoodDTO = {
  id: number;
  name: string;
  slug: string;
  description: string;
};

export type PhotographerDTO = {
  id: number;
  name: string;
  slug: string;
  area: string;
  bio: string;
  statement: string;
  photographyMeaning: string;
  featured: boolean;
  portraitUrl: string | null;
  photoCount?: number;
  createdAt?: Date | string | null;
};

export type PhotoDTO = {
  id: number;
  title: string;
  slug: string;
  story: string;
  imageUrl: string;
  imageAlt: string;
  photographerId: number | null;
  themeId: number | null;
  neighbourhoodId: number | null;
  workshopLocation: string;
  year: number;
  featured: boolean;
  curated: boolean;
  publicationStatus: "submitted" | "under_review" | "approved" | "needs_changes" | "declined";
  createdAt?: Date | string | null;
  photographer: PhotographerDTO | null;
  theme: ThemeDTO | null;
  neighbourhood: NeighbourhoodDTO | null;
};

export type ExhibitionDTO = {
  id: number;
  title: string;
  slug: string;
  venue: string;
  address: string;
  description: string;
  startDate: string | null;
  endDate: string | null;
  openingTimes: string;
  info: string;
  featuredImageUrl: string | null;
  status: string;
};

/* ------------------------- CMS form inputs ------------------------------- */
export type PhotographerInput = {
  name: string;
  area: string;
  bio: string;
  statement: string;
  photographyMeaning: string;
  featured: boolean;
  portraitUrl: string;
};

export type PhotoInput = {
  title: string;
  story: string;
  imageUrl: string;
  imageAlt: string;
  photographerId: number | null;
  themeId: number | null;
  neighbourhoodId: number | null;
  workshopLocation: string;
  year: number;
  featured: boolean;
  curated: boolean;
  publicationStatus: "submitted" | "under_review" | "approved" | "needs_changes" | "declined";
};

export type ExhibitionInput = {
  title: string;
  venue: string;
  address: string;
  description: string;
  startDate: string | null;
  endDate: string | null;
  openingTimes: string;
  info: string;
  featuredImageUrl: string;
  status: string;
};
