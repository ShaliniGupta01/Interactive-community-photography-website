import ExhibitionsManager from "@/components/admin/exhibitions-manager";
import { getExhibitions } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminExhibitionsPage() {
  const exhibitions = await getExhibitions();
  return <ExhibitionsManager initial={exhibitions} />;
}
