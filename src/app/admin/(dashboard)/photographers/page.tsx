import PhotographersManager from "@/components/admin/photographers-manager";
import { getPhotographers } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminPhotographersPage() {
  const photographers = await getPhotographers();
  return <PhotographersManager initial={photographers} />;
}
