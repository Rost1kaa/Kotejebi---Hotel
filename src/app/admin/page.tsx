import { redirect } from "next/navigation";

import { AdminDashboardView } from "@/components/dashboard/AdminDashboardView";
import { getServerAuthState } from "@/lib/auth/serverState";
import { getAdminCottages, type Cottage } from "@/lib/cottagesDb";

export default async function AdminPage() {
  const authState = await getServerAuthState();

  if (!authState.isLoggedIn) {
    redirect("/login");
  }

  if (!authState.isAdmin) {
    redirect("/dashboard");
  }

  let cottages: Cottage[] = [];

  try {
    cottages = await getAdminCottages();
  } catch {
    cottages = [];
  }

  return <AdminDashboardView cottages={cottages} />;
}
