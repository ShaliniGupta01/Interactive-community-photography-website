import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PhotographerProfileForm from "@/components/photographer-profile-form";
import { db } from "@/db";
import type { Neighbourhood, Photographer, Photo, Theme, User } from "@/db/schema";
import { photographerLogoutAction } from "@/lib/actions";
import { mapPhoto, mapPhotographer } from "@/lib/data";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Your photographer profile",
};

export default async function PhotographerProfilePage() {
  const session = await getSession();
  if (!session || session.role !== "photographer") redirect("/photographers/login");

  const database = await db;
  const user = await database.collection<User>("users").findOne({ username: session.username });
  if (!user) redirect("/photographers/login");

  const profile = await database.collection<Photographer>("photographers").findOne({ userId: user.id });
  if (!profile) redirect("/photographers/signup");

  const photos = await database.collection<Photo>("photos").find({ photographerId: profile.id }).sort({ createdAt: -1, sortOrder: 1 }).toArray();
  const mappedPhotos = await Promise.all(
    photos.map(async (photo) => {
      const [photographer, theme, neighbourhood] = await Promise.all([
        photo.photographerId ? database.collection<Photographer>("photographers").findOne({ id: photo.photographerId }) : null,
        photo.themeId ? database.collection<Theme>("themes").findOne({ id: photo.themeId }) : null,
        photo.neighbourhoodId ? database.collection<Neighbourhood>("neighbourhoods").findOne({ id: photo.neighbourhoodId }) : null,
      ]);
      return mapPhoto({ ...photo, photographer: photographer ?? null, theme: theme ?? null, neighbourhood: neighbourhood ?? null });
    }),
  );

  const mappedProfile = mapPhotographer({ ...profile, photoCount: photos.length });
  const publishedCount = mappedPhotos.filter((photo) => photo.publicationStatus === "approved").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Photographer dashboard</p>
          <h1 className="mt-2 font-display text-4xl font-bold">{mappedProfile.name}</h1>
        </div>
        <form action={photographerLogoutAction}>
          <button
            type="submit"
            className="rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-semibold text-ink hover:bg-cream"
          >
            Log out
          </button>
        </form>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-line bg-card p-6">
            <h2 className="font-display text-2xl font-bold">Your story</h2>
            <p className="mt-3 text-ink-soft">{mappedProfile.statement || "Capturing everyday life through my lens."}</p>
            <p className="mt-4 leading-relaxed text-ink-soft">{mappedProfile.bio}</p>
            <p className="mt-4 rounded-2xl bg-cream p-4 text-sm font-medium text-ink">
              {mappedProfile.photographyMeaning}
            </p>
          </div>

          <PhotographerProfileForm />
        </div>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-line bg-card p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Profile</p>
            <div className="mt-4 flex items-center gap-4">
              <div className="grid h-16 w-16 place-items-center rounded-full bg-brand-soft text-xl font-bold text-brand">
                {mappedProfile.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
              </div>
              <div>
                <p className="font-display text-2xl font-bold">{mappedProfile.name}</p>
                <p className="text-sm text-ink-soft">{mappedProfile.area}</p>
              </div>
            </div>
            <div className="mt-5 border-t border-line pt-4">
              <p className="text-sm text-ink-muted">Published photos</p>
              <p className="mt-1 font-display text-4xl font-bold text-ink">{publishedCount}</p>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-card p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Your submissions</p>
            <p className="mt-2 text-sm text-ink-soft">Track each photo while the team reviews it.</p>
            <div className="mt-4 space-y-3">
              {mappedPhotos.length === 0 ? (
                <p className="text-sm text-ink-muted">No photos submitted yet.</p>
              ) : (
                mappedPhotos.map((photo) => (
                  <div key={photo.id} className="rounded-2xl bg-cream p-3">
                    <p className="truncate text-sm font-semibold text-ink">{photo.title}</p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wide text-brand">
                      {photo.publicationStatus.replaceAll("_", " ")}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-card p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Public profile</p>
            <Link href={`/photographers/${mappedProfile.slug}`} className="mt-3 inline-flex text-sm font-semibold text-brand hover:text-brand-deep">
              View public photographer page →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
