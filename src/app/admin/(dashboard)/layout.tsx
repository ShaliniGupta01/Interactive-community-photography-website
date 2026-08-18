import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import AdminChrome from "@/components/admin/admin-chrome";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  return <AdminChrome>{children}</AdminChrome>;
}
