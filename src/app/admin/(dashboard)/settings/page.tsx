import SettingsManager from "@/components/admin/settings-manager";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSettings();
  return <SettingsManager initial={settings} />;
}
