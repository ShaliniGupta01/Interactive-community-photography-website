import { db } from "@/db";
import type { Filter } from "mongodb";
import type { AdminNotification, Enquiry, Exhibition, Neighbourhood, Photo, Photographer, PhotographerActivity, Theme, User } from "@/db/schema";
import type { ExhibitionDTO, NeighbourhoodDTO, PhotoDTO, PhotographerDTO, ThemeDTO } from "@/lib/types";

export function mapPhotographer(p: Photographer & { photoCount?: number }): PhotographerDTO { return { id:p.id,name:p.name,slug:p.slug,area:p.area,bio:p.bio,statement:p.statement,photographyMeaning:p.photographyMeaning,featured:p.featured,portraitUrl:p.portraitUrl ?? null,photoCount:p.photoCount,createdAt:p.createdAt ?? null }; }
export function mapTheme(t: Theme): ThemeDTO { return { id:t.id,name:t.name,slug:t.slug,description:t.description,color:t.color }; }
export function mapNeighbourhood(n: Neighbourhood): NeighbourhoodDTO { return { id:n.id,name:n.name,slug:n.slug,description:n.description }; }
export function mapExhibition(e: Exhibition): ExhibitionDTO { return { id:e.id,title:e.title,slug:e.slug,venue:e.venue,address:e.address,description:e.description,startDate:e.startDate?.toISOString() ?? null,endDate:e.endDate?.toISOString() ?? null,openingTimes:e.openingTimes,info:e.info,featuredImageUrl:e.featuredImageUrl ?? null,status:e.status }; }
export function mapPhoto(p: Photo & { photographer: Photographer | null; theme: Theme | null; neighbourhood: Neighbourhood | null }): PhotoDTO { return { id:p.id,title:p.title,slug:p.slug,story:p.story,imageUrl:p.imageUrl,imageAlt:p.imageAlt,photographerId:p.photographerId,themeId:p.themeId,neighbourhoodId:p.neighbourhoodId,workshopLocation:p.workshopLocation,year:p.year,featured:p.featured,curated:p.curated,publicationStatus:p.publicationStatus ?? "approved",createdAt:p.createdAt ?? null,photographer:p.photographer ? mapPhotographer(p.photographer) : null,theme:p.theme ? mapTheme(p.theme) : null,neighbourhood:p.neighbourhood ? mapNeighbourhood(p.neighbourhood) : null }; }

async function mapPhotos(rows: Photo[]): Promise<PhotoDTO[]> {
  const database = await db;
  const [people, themeRows, areas] = await Promise.all([database.collection<Photographer>("photographers").find({}).toArray(),database.collection<Theme>("themes").find({}).toArray(),database.collection<Neighbourhood>("neighbourhoods").find({}).toArray()]);
  const person = new Map(people.map((x) => [x.id, x])); const theme = new Map(themeRows.map((x) => [x.id, x])); const area = new Map(areas.map((x) => [x.id, x]));
  return rows.map((p) => mapPhoto({ ...p, photographer:p.photographerId ? person.get(p.photographerId) ?? null : null, theme:p.themeId ? theme.get(p.themeId) ?? null : null, neighbourhood:p.neighbourhoodId ? area.get(p.neighbourhoodId) ?? null : null }));
}
async function photos(filter: Record<string, unknown> = {}) { const database = await db; return mapPhotos(await database.collection<Photo>("photos").find(filter).sort({sortOrder:1,createdAt:-1}).toArray()); }
const publishedFilter: Filter<Photo> = { $or: [{ publicationStatus: "approved" }, { publicationStatus: { $exists: false } }] };
const publishedPhotos = (filter: Record<string, unknown> = {}) => photos({ ...filter, ...publishedFilter });
export const getAllPhotos = () => publishedPhotos();
export const getAdminPhotos = () => photos();
export const getFeaturedPhotos = () => publishedPhotos({featured:true});
export const getCuratedPhotos = () => publishedPhotos({curated:true});
export async function getThemes() { const d=await db; return (await d.collection<Theme>("themes").find({}).sort({sortOrder:1}).toArray()).map(mapTheme); }
export async function getNeighbourhoods() { const d=await db; return (await d.collection<Neighbourhood>("neighbourhoods").find({}).sort({sortOrder:1}).toArray()).map(mapNeighbourhood); }
async function photographers(filter: Record<string, unknown> = {}) { const d=await db; const [rows, allPhotos]=await Promise.all([d.collection<Photographer>("photographers").find(filter).sort({createdAt:-1,id:-1}).toArray(),d.collection<Photo>("photos").find({}).toArray()]); return rows.map((p)=>mapPhotographer({...p,photoCount:allPhotos.filter((x)=>x.photographerId===p.id).length})); }
export const getPhotographers = () => photographers();
export const getFeaturedPhotographers = () => photographers({featured:true});
export async function getPhotographerBySlug(slug:string) { const d=await db; const row=await d.collection<Photographer>("photographers").findOne({slug}); if(!row)return null; const publicPhotos=await publishedPhotos({photographerId:row.id}); const p=mapPhotographer({...row,photoCount:publicPhotos.length}); return {...p,photos:publicPhotos}; }

export async function getPhotographerAuditSummary() {
  const d = await db;
  const [users, profiles, activity] = await Promise.all([
    d.collection<User>("users").find({ role: "photographer" }).sort({ createdAt: -1 }).toArray(),
    d.collection<Photographer>("photographers").find({}).sort({ createdAt: -1 }).toArray(),
    d.collection<PhotographerActivity>("photographer_activity").find({}).sort({ createdAt: -1 }).toArray(),
  ]);

  const profilesByUser = new Map(profiles.map((profile) => [profile.userId, profile]));
  const activityByUser = new Map<number, PhotographerActivity[]>();

  for (const item of activity) {
    if (!item.userId) continue;
    const list = activityByUser.get(item.userId) ?? [];
    list.push(item);
    activityByUser.set(item.userId, list);
  }

  return users.map((user) => {
    const profile = profilesByUser.get(user.id) ?? null;
    const events = (activityByUser.get(user.id) ?? []).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const signUp = user.createdAt;
    const loginEvent = events.find((event) => event.action === "login");
    const lastLogin = loginEvent ? loginEvent.createdAt : null;

    return {
      id: user.id,
      username: user.username,
      name: profile?.name ?? "Unknown photographer",
      area: profile?.area ?? "",
      slug: profile?.slug ?? null,
      signUpAt: signUp,
      lastLoginAt: lastLogin,
      activityCount: events.length,
      recentActivities: events.slice(0, 5).map((event) => ({
        id: event.id,
        action: event.action,
        title: event.title,
        details: event.details,
        createdAt: event.createdAt,
      })),
    };
  });
}

export async function getAdminInbox() {
  const d = await db;
  const [notifications, enquiries] = await Promise.all([
    d.collection<AdminNotification>("admin_notifications").find({}).sort({ createdAt: -1 }).limit(100).toArray(),
    d.collection<Enquiry>("enquiries").find({}).sort({ createdAt: -1 }).limit(100).toArray(),
  ]);
  return { notifications, enquiries, unreadCount: notifications.filter((item) => !item.read).length, newEnquiryCount: enquiries.filter((item) => item.status === "new").length };
}

export async function getExhibitions() { const d=await db; return (await d.collection<Exhibition>("exhibitions").find({}).sort({startDate:1}).toArray()).map(mapExhibition); }
export async function getSettings() { const d=await db; const rows=await d.collection<{key:string;value:string}>("settings").find({}).toArray(); return Object.fromEntries(rows.map((x)=>[x.key,x.value])); }
export async function getStats() { const d=await db; const [photos,photographers,neighbourhoods,themes]=await Promise.all([d.collection("photos").countDocuments(),d.collection("photographers").countDocuments(),d.collection("neighbourhoods").countDocuments(),d.collection("themes").countDocuments()]); return {photos,photographers,neighbourhoods,themes}; }
export async function getPhotoBySlug(slug:string) { const d=await db; return (await mapPhotos(await d.collection<Photo>("photos").find({slug, ...publishedFilter}).toArray()))[0] ?? null; }
export async function getThemeBySlug(slug:string) { const d=await db; const theme=await d.collection<Theme>("themes").findOne({slug}); return theme ? {theme:mapTheme(theme),photos:await publishedPhotos({themeId:theme.id})}:null; }
export async function getNeighbourhoodBySlug(slug:string) { const d=await db; const neighbourhood=await d.collection<Neighbourhood>("neighbourhoods").findOne({slug}); return neighbourhood ? {neighbourhood:mapNeighbourhood(neighbourhood),photos:await publishedPhotos({neighbourhoodId:neighbourhood.id})}:null; }
export async function getRelatedPhotos(photo:PhotoDTO,limit=4) { const d=await db; const match:any[]=[]; if(photo.themeId)match.push({themeId:photo.themeId}); if(photo.neighbourhoodId)match.push({neighbourhoodId:photo.neighbourhoodId}); if(photo.photographerId)match.push({photographerId:photo.photographerId}); return mapPhotos(await d.collection<Photo>("photos").find({id:{$ne:photo.id},$and:[publishedFilter,{$or:match}]}).sort({sortOrder:1}).limit(limit).toArray()); }
