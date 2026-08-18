import TaxonomyManager from "@/components/admin/taxonomy-manager";
import { getNeighbourhoods, getThemes } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminTaxonomyPage() {
  const [themes, neighbourhoods] = await Promise.all([getThemes(), getNeighbourhoods()]);
  return <TaxonomyManager themes={themes} neighbourhoods={neighbourhoods} />;
}
