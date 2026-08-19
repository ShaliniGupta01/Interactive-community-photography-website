"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import type { AdminNotification, Enquiry, Exhibition, Neighbourhood, Photo, PhotoPublicationStatus, Photographer, PhotographerActivity, Setting, Theme, User } from "@/db/schema";
import { mapExhibition, mapNeighbourhood, mapPhoto, mapPhotographer, mapTheme } from "@/lib/data";
import { clearSession, getSession, hashPassword, setSession, verifyPassword } from "@/lib/session";
import type { ExhibitionDTO, ExhibitionInput, NeighbourhoodDTO, PhotoDTO, PhotoInput, PhotographerDTO, PhotographerInput, ThemeDTO } from "@/lib/types";
import { slugify } from "@/lib/utils";

export type LoginState = { error?: string };
export type PhotographerSignupState = { error?: string; success?: string };
export type PhotographerPhotoState = { error?: string; success?: string };
export type EnquiryState = { error?: string; success?: string };

const now = () => new Date();
const revalidateAll = () => revalidatePath("/", "layout");

async function requireSession() {
  const s = await getSession();
  if (!s) redirect("/admin/login");
  if (s.role !== "admin") redirect("/admin/login");
  return s;
}

async function requirePhotographerSession() {
  const s = await getSession();
  if (!s) redirect("/photographers/login");
  if (s.role !== "photographer") redirect("/photographers/login");
  return s;
}

async function nextId(collection: string) {
  const d = await db;
  const row = await d.collection<{ id: number }>(collection).find({}).sort({ id: -1 }).limit(1).next();
  return (row?.id ?? 0) + 1;
}

async function recordPhotographerActivity(input: { userId: number | null; photographerId: number | null; action: string; title: string; details?: string }) {
  const d = await db;
  const row: PhotographerActivity = {
    id: await nextId("photographer_activity"),
    userId: input.userId,
    photographerId: input.photographerId,
    action: input.action,
    title: input.title,
    details: input.details ?? "",
    createdAt: now(),
  };
  await d.collection<PhotographerActivity>("photographer_activity").insertOne(row);
}

async function recordAdminNotification(input: { type: string; title: string; details: string; href?: string }) {
  const d = await db;
  const row: AdminNotification = {
    id: await nextId("admin_notifications"), type: input.type, title: input.title,
    details: input.details, href: input.href ?? "/admin/inbox", read: false, createdAt: now(),
  };
  await d.collection<AdminNotification>("admin_notifications").insertOne(row);
}

export async function submitEnquiryAction(_: EnquiryState, form: FormData): Promise<EnquiryState> {
  const kind = String(form.get("kind") ?? "");
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const subject = String(form.get("subject") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  if (!['client_project', 'print_order', 'photographer_booking'].includes(kind) || !name || !email || !message) return { error: "Please enter your name, email and message." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Please enter a valid email address." };
  const d = await db;
  const row: Enquiry = { id: await nextId("enquiries"), kind: kind as Enquiry["kind"], name, email, subject,
    organisation: String(form.get("organisation") ?? "").trim(), phone: String(form.get("phone") ?? "").trim(),
    message, photographerId: Number(form.get("photographerId")) || null, photoId: Number(form.get("photoId")) || null,
    status: "new", createdAt: now(), updatedAt: now() };
  await d.collection<Enquiry>("enquiries").insertOne(row);
  await recordAdminNotification({ type: "enquiry", title: `New ${kind.replaceAll("_", " ")} enquiry`, details: `${name}: ${subject || "New enquiry"}`, href: "/admin/inbox" });
  return { success: "Thank you — the team has received your enquiry and will be in touch." };
}

export async function updateEnquiryStatusAction(id: number, status: Enquiry["status"]) {
  await requireSession();
  if (!["new", "in_progress", "completed", "declined"].includes(status)) return;
  const d = await db;
  await d.collection<Enquiry>("enquiries").updateOne({ id }, { $set: { status, updatedAt: now() } });
  await recordAdminNotification({ type: "admin_update", title: "Enquiry status updated", details: `Enquiry #${id} is now ${status.replaceAll("_", " ")}.`, href: "/admin/inbox" });
  revalidatePath("/admin/inbox");
}

async function uniqueSlug(base: string, collection: "photos" | "photographers" | "exhibitions") {
  const d = await db;
  const root = slugify(base) || "untitled";
  let slug = root;
  let n = 2;
  while (await d.collection(collection).findOne({ slug })) slug = `${root}-${n++}`;
  return slug;
}

export async function loginAction(_: LoginState, form: FormData): Promise<LoginState> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!username || !password) return { error: "Enter your username and password." };
  const d = await db;
  const user = await d.collection<User>("users").findOne({ username });
  if (!user || !verifyPassword(password, user.passwordHash)) return { error: "Those details don't match our records." };
  if (user.role !== "admin") return { error: "This account does not have admin access." };
  await setSession(user.username, "admin");
  redirect("/admin");
}

export async function photographerLoginAction(_: LoginState, form: FormData): Promise<LoginState> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!username || !password) return { error: "Enter your email or username and password." };
  const d = await db;
  const user = await d.collection<User>("users").findOne({ username });
  if (!user || !verifyPassword(password, user.passwordHash)) return { error: "Those details don't match our records." };
  if (user.role !== "photographer") return { error: "This account is not registered as a photographer." };
  const profile = await d.collection<Photographer>("photographers").findOne({ userId: user.id });
  await setSession(user.username, "photographer");
  await recordPhotographerActivity({
    userId: user.id,
    photographerId: profile?.id ?? null,
    action: "login",
    title: "Logged in",
    details: `Signed in to the photographer dashboard for ${profile?.name ?? user.username}.`,
  });
  await recordAdminNotification({ type: "photographer", title: "Photographer signed in", details: `${profile?.name ?? user.username} signed in.`, href: "/admin/photographers/activity" });
  redirect("/photographers/profile");
}

export async function photographerSignupAction(_: PhotographerSignupState, form: FormData): Promise<PhotographerSignupState> {
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const area = String(form.get("area") ?? "").trim();
  const statement = String(form.get("statement") ?? "").trim();
  const bio = String(form.get("bio") ?? "").trim();
  const photographyMeaning = String(form.get("photographyMeaning") ?? "").trim();
  const portraitUrl = String(form.get("portraitUrl") ?? "").trim();

  if (!name || !email || !password || !area) return { error: "Name, email, password and area are required." };
  if (password.length < 8) return { error: "Choose a password with at least 8 characters." };

  const d = await db;
  const existingUser = await d.collection<User>("users").findOne({ username: email });
  if (existingUser) return { error: "An account already exists for that email address." };

  const userId = await nextId("users");
  const photographerId = await nextId("photographers");
  const photographerSlug = await uniqueSlug(name, "photographers");

  const userRow: User = {
    id: userId,
    username: email,
    passwordHash: hashPassword(password),
    role: "photographer",
    createdAt: now(),
  };

  const profileRow: Photographer = {
    id: photographerId,
    userId,
    name,
    slug: photographerSlug,
    area,
    bio: bio || "I’m documenting everyday life through the lens of my community.",
    statement: statement || "Capturing stories of everyday life, one frame at a time.",
    photographyMeaning: photographyMeaning || "Photography helps me notice the small details that make a place feel like home.",
    featured: false,
    portraitUrl: portraitUrl || null,
    sortOrder: 999,
    createdAt: now(),
    updatedAt: now(),
  };

  await Promise.all([
    d.collection<User>("users").insertOne(userRow),
    d.collection<Photographer>("photographers").insertOne(profileRow),
  ]);

  await recordPhotographerActivity({
    userId: userId,
    photographerId: photographerId,
    action: "signup",
    title: "Signed up",
    details: `${name} created a photographer profile in ${area}.`,
  });
  await recordAdminNotification({ type: "photographer", title: "New photographer profile", details: `${name} joined from ${area}.`, href: "/admin/photographers/activity" });

  await setSession(email, "photographer");
  revalidateAll();
  redirect("/photographers/profile");
}

export async function logoutAction() {
  await clearSession();
  redirect("/admin/login");
}

export async function photographerLogoutAction() {
  await clearSession();
  redirect("/photographers/login");
}

export async function createPhotographerPhotoAction(_: PhotographerPhotoState, form: FormData): Promise<PhotographerPhotoState> {
  const session = await requirePhotographerSession();
  const d = await db;
  const user = await d.collection<User>("users").findOne({ username: session.username });
  if (!user) return { error: "Your photographer account could not be found." };

  const profile = await d.collection<Photographer>("photographers").findOne({ userId: user.id });
  if (!profile) return { error: "Create your photographer profile before uploading photos." };

  const title = String(form.get("title") ?? "").trim();
  const imageUrl = String(form.get("imageUrl") ?? "").trim();
  const story = String(form.get("story") ?? "").trim();
  const imageAlt = String(form.get("imageAlt") ?? "").trim() || title;

  if (!title || !imageUrl || !story) return { error: "Title, image URL and story are required." };

  const row: Photo = {
    id: await nextId("photos"),
    slug: await uniqueSlug(title, "photos"),
    title,
    story,
    imageUrl,
    imageAlt,
    photographerId: profile.id,
    themeId: null,
    neighbourhoodId: null,
    workshopLocation: String(form.get("workshopLocation") ?? "").trim() || "Community photo walk",
    year: Number(form.get("year")) || new Date().getFullYear(),
    featured: false,
    curated: false,
    publicationStatus: "submitted",
    sortOrder: 999,
    createdAt: now(),
    updatedAt: now(),
  };

  await d.collection<Photo>("photos").insertOne(row);
  await recordPhotographerActivity({
    userId: user.id,
    photographerId: profile.id,
    action: "photo_uploaded",
    title: "Photo submitted for review",
    details: `Published “${title}” to the public archive.`,
  });
  await recordAdminNotification({ type: "photo", title: "New photographer photo", details: `${profile.name} posted “${title}”.`, href: "/admin/photos" });
  revalidateAll();
  revalidatePath("/photographers/profile");
  return { success: "Your photograph has been submitted for review." };
}

export async function changePasswordAction(input: { current: string; next: string }) {
  const s = await requireSession();
  const d = await db;
  const u = await d.collection<User>("users").findOne({ username: s.username });
  if (!u || !verifyPassword(input.current, u.passwordHash)) return { ok: false, error: "Your current password is incorrect." };
  if (input.next.length < 8) return { ok: false, error: "New password must be at least 8 characters." };
  await d.collection<User>("users").updateOne({ id: u.id }, { $set: { passwordHash: hashPassword(input.next) } });
  await recordAdminNotification({ type: "admin_update", title: "Admin password changed", details: "The administrator password was updated.", href: "/admin/settings" });
  return { ok: true };
}

export async function createPhotographer(input: PhotographerInput): Promise<PhotographerDTO> {
  await requireSession();
  const d = await db;
  const row: Photographer = {
    id: await nextId("photographers"),
    userId: null,
    name: input.name.trim(),
    slug: await uniqueSlug(input.name, "photographers"),
    area: input.area.trim(),
    bio: input.bio.trim(),
    statement: input.statement.trim(),
    photographyMeaning: input.photographyMeaning.trim(),
    featured: input.featured,
    portraitUrl: input.portraitUrl.trim() || null,
    sortOrder: 999,
    createdAt: now(),
    updatedAt: now(),
  };
  await d.collection<Photographer>("photographers").insertOne(row);
  await recordAdminNotification({ type: "admin_update", title: "Photographer created", details: `${row.name} was added by an administrator.`, href: "/admin/photographers" });
  revalidateAll();
  return mapPhotographer(row);
}

export async function updatePhotographer(id: number, input: PhotographerInput): Promise<PhotographerDTO> {
  await requireSession();
  const d = await db;
  await d.collection<Photographer>("photographers").updateOne({ id }, { $set: { name: input.name.trim(), area: input.area.trim(), bio: input.bio.trim(), statement: input.statement.trim(), photographyMeaning: input.photographyMeaning.trim(), featured: input.featured, portraitUrl: input.portraitUrl.trim() || null, updatedAt: now() } });
  await recordAdminNotification({ type: "admin_update", title: "Photographer updated", details: `${input.name.trim()} profile was updated.`, href: "/admin/photographers" });
  revalidateAll();
  return mapPhotographer((await d.collection<Photographer>("photographers").findOne({ id }))!);
}

export async function deletePhotographer(id: number) {
  await requireSession();
  const d = await db;
  await Promise.all([d.collection<Photo>("photos").updateMany({ photographerId: id }, { $set: { photographerId: null } }), d.collection("photographers").deleteOne({ id })]);
  await recordAdminNotification({ type: "admin_update", title: "Photographer deleted", details: `Photographer #${id} was removed.`, href: "/admin/photographers" });
  revalidateAll();
}

async function fetchPhoto(id: number) {
  const d = await db;
  const p = await d.collection<Photo>("photos").findOne({ id });
  if (!p) return null;
  const [photographer, theme, neighbourhood] = await Promise.all([
    p.photographerId ? d.collection<Photographer>("photographers").findOne({ id: p.photographerId }) : null,
    p.themeId ? d.collection<Theme>("themes").findOne({ id: p.themeId }) : null,
    p.neighbourhoodId ? d.collection<Neighbourhood>("neighbourhoods").findOne({ id: p.neighbourhoodId }) : null,
  ]);
  return mapPhoto({ ...p, photographer, theme, neighbourhood });
}

function photoValues(input: PhotoInput) {
  return {
    title: input.title.trim(),
    story: input.story.trim(),
    imageUrl: input.imageUrl.trim(),
    imageAlt: input.imageAlt.trim(),
    photographerId: input.photographerId,
    themeId: input.themeId,
    neighbourhoodId: input.neighbourhoodId,
    workshopLocation: input.workshopLocation.trim(),
    year: Number(input.year) || new Date().getFullYear(),
    featured: input.featured,
    curated: input.curated,
    publicationStatus: input.publicationStatus,
  };
}

export async function createPhoto(input: PhotoInput): Promise<PhotoDTO> {
  await requireSession();
  const d = await db;
  const row: Photo = { id: await nextId("photos"), slug: await uniqueSlug(input.title, "photos"), ...photoValues(input), sortOrder: 999, createdAt: now(), updatedAt: now() };
  await d.collection<Photo>("photos").insertOne(row);
  await recordAdminNotification({ type: "admin_update", title: "Photograph added", details: `“${row.title}” was added by an administrator.`, href: "/admin/photos" });
  revalidateAll();
  return (await fetchPhoto(row.id))!;
}

export async function updatePhotoPublicationStatus(id: number, publicationStatus: PhotoPublicationStatus): Promise<PhotoDTO> {
  await requireSession();
  if (!['submitted', 'under_review', 'approved', 'needs_changes', 'declined'].includes(publicationStatus)) {
    throw new Error("Invalid review status.");
  }
  const d = await db;
  const photo = await d.collection<Photo>("photos").findOne({ id });
  if (!photo) throw new Error("Photograph not found.");

  await d.collection<Photo>("photos").updateOne({ id }, { $set: { publicationStatus, updatedAt: now() } });
  const photographer = photo.photographerId
    ? await d.collection<Photographer>("photographers").findOne({ id: photo.photographerId })
    : null;
  if (photographer) {
    await recordPhotographerActivity({
      userId: photographer.userId,
      photographerId: photographer.id,
      action: "photo_reviewed",
      title: "Photo review updated",
      details: `Your photo is now ${publicationStatus.replaceAll("_", " ")}.`,
    });
  }
  await recordAdminNotification({ type: "admin_update", title: "Photo review updated", details: `Photo #${id} is now ${publicationStatus.replaceAll("_", " ")}.`, href: "/admin/photos" });
  revalidateAll();
  revalidatePath("/photographers/profile");
  return (await fetchPhoto(id))!;
}

export async function updatePhoto(id: number, input: PhotoInput): Promise<PhotoDTO> {
  await requireSession();
  const d = await db;
  await d.collection<Photo>("photos").updateOne({ id }, { $set: { ...photoValues(input), updatedAt: now() } });
  await recordAdminNotification({ type: "admin_update", title: "Photograph updated", details: `“${input.title.trim()}” was updated.`, href: "/admin/photos" });
  revalidateAll();
  return (await fetchPhoto(id))!;
}

export async function deletePhoto(id: number) {
  await requireSession();
  const d = await db;
  await d.collection("photos").deleteOne({ id });
  await recordAdminNotification({ type: "admin_update", title: "Photograph deleted", details: `Photograph #${id} was removed.`, href: "/admin/photos" });
  revalidateAll();
}

async function taxonomy(collection: "themes" | "neighbourhoods", id: number) {
  const d = await db;
  return d.collection<Theme | Neighbourhood>(collection).findOne({ id });
}

export async function createTheme(input: { name: string; description: string; color: string }): Promise<ThemeDTO> {
  await requireSession();
  const d = await db;
  const row: Theme = { id: await nextId("themes"), name: input.name.trim(), slug: slugify(input.name), description: input.description.trim(), color: input.color, sortOrder: 999, createdAt: now() };
  await d.collection<Theme>("themes").insertOne(row);
  await recordAdminNotification({ type: "admin_update", title: "Theme added", details: `${row.name} was added.`, href: "/admin/taxonomy" });
  revalidateAll();
  return mapTheme(row);
}

export async function updateTheme(id: number, input: { name: string; description: string; color: string }): Promise<ThemeDTO> {
  await requireSession();
  const d = await db;
  await d.collection<Theme>("themes").updateOne({ id }, { $set: { name: input.name.trim(), description: input.description.trim(), color: input.color } });
  await recordAdminNotification({ type: "admin_update", title: "Theme updated", details: `${input.name.trim()} was updated.`, href: "/admin/taxonomy" });
  revalidateAll();
  return mapTheme((await taxonomy("themes", id)) as Theme);
}

export async function deleteTheme(id: number) {
  await requireSession();
  const d = await db;
  await Promise.all([d.collection<Photo>("photos").updateMany({ themeId: id }, { $set: { themeId: null } }), d.collection("themes").deleteOne({ id })]);
  await recordAdminNotification({ type: "admin_update", title: "Theme deleted", details: `Theme #${id} was removed.`, href: "/admin/taxonomy" });
  revalidateAll();
}

export async function createNeighbourhood(input: { name: string; description: string }): Promise<NeighbourhoodDTO> {
  await requireSession();
  const d = await db;
  const row: Neighbourhood = { id: await nextId("neighbourhoods"), name: input.name.trim(), slug: slugify(input.name), description: input.description.trim(), sortOrder: 999, createdAt: now() };
  await d.collection<Neighbourhood>("neighbourhoods").insertOne(row);
  await recordAdminNotification({ type: "admin_update", title: "Area added", details: `${row.name} was added.`, href: "/admin/taxonomy" });
  revalidateAll();
  return mapNeighbourhood(row);
}

export async function updateNeighbourhood(id: number, input: { name: string; description: string }): Promise<NeighbourhoodDTO> {
  await requireSession();
  const d = await db;
  await d.collection<Neighbourhood>("neighbourhoods").updateOne({ id }, { $set: { name: input.name.trim(), description: input.description.trim() } });
  await recordAdminNotification({ type: "admin_update", title: "Area updated", details: `${input.name.trim()} was updated.`, href: "/admin/taxonomy" });
  revalidateAll();
  return mapNeighbourhood((await taxonomy("neighbourhoods", id)) as Neighbourhood);
}

export async function deleteNeighbourhood(id: number) {
  await requireSession();
  const d = await db;
  await Promise.all([d.collection<Photo>("photos").updateMany({ neighbourhoodId: id }, { $set: { neighbourhoodId: null } }), d.collection("neighbourhoods").deleteOne({ id })]);
  await recordAdminNotification({ type: "admin_update", title: "Area deleted", details: `Area #${id} was removed.`, href: "/admin/taxonomy" });
  revalidateAll();
}

const toDate = (v?: string | null) => (v && !Number.isNaN(new Date(v).getTime()) ? new Date(v) : null);

export async function createExhibition(input: ExhibitionInput): Promise<ExhibitionDTO> {
  await requireSession();
  const d = await db;
  const row: Exhibition = { id: await nextId("exhibitions"), title: input.title.trim(), slug: await uniqueSlug(input.title, "exhibitions"), venue: input.venue.trim(), address: input.address.trim(), description: input.description.trim(), startDate: toDate(input.startDate), endDate: toDate(input.endDate), openingTimes: input.openingTimes.trim(), info: input.info.trim(), featuredImageUrl: input.featuredImageUrl.trim() || null, status: input.status || "upcoming", createdAt: now() };
  await d.collection<Exhibition>("exhibitions").insertOne(row);
  await recordAdminNotification({ type: "admin_update", title: "Exhibition added", details: `“${row.title}” was published.`, href: "/admin/exhibitions" });
  revalidateAll();
  return mapExhibition(row);
}

export async function updateExhibition(id: number, input: ExhibitionInput): Promise<ExhibitionDTO> {
  await requireSession();
  const d = await db;
  await d.collection<Exhibition>("exhibitions").updateOne({ id }, { $set: { title: input.title.trim(), venue: input.venue.trim(), address: input.address.trim(), description: input.description.trim(), startDate: toDate(input.startDate), endDate: toDate(input.endDate), openingTimes: input.openingTimes.trim(), info: input.info.trim(), featuredImageUrl: input.featuredImageUrl.trim() || null, status: input.status || "upcoming" } });
  await recordAdminNotification({ type: "admin_update", title: "Exhibition updated", details: `“${input.title.trim()}” was updated.`, href: "/admin/exhibitions" });
  revalidateAll();
  return mapExhibition((await d.collection<Exhibition>("exhibitions").findOne({ id }))!);
}

export async function deleteExhibition(id: number) {
  await requireSession();
  const d = await db;
  await d.collection("exhibitions").deleteOne({ id });
  await recordAdminNotification({ type: "admin_update", title: "Exhibition deleted", details: `Exhibition #${id} was removed.`, href: "/admin/exhibitions" });
  revalidateAll();
}

export async function saveSettings(entries: Record<string, string>) {
  await requireSession();
  const d = await db;
  await Promise.all(Object.entries(entries).map(([key, value]) => d.collection<Setting>("settings").updateOne({ key }, { $set: { value: value ?? "", updatedAt: now() }, $setOnInsert: { id: 0, key } }, { upsert: true })));
  await recordAdminNotification({ type: "admin_update", title: "Site settings updated", details: `${Object.keys(entries).length} setting(s) were saved.`, href: "/admin/settings" });
  revalidateAll();
  return { ok: true };
}
