import { redirect } from "next/navigation";

import { AdminDashboardView } from "@/components/dashboard/AdminDashboardView";
import { getServerAuthState } from "@/lib/auth/serverState";
import { getAdminDashboardData, type AdminDashboardData } from "@/lib/adminDashboard";

const emptyData: AdminDashboardData = {
  stats: {
    totalUsers: 0,
    totalListings: 0,
    pendingListings: 0
  },
  listings: [],
  users: []
};

export default async function AdminPage() {
  const authState = await getServerAuthState();

  if (!authState.isLoggedIn) {
    redirect("/login?next=/admin");
  }

  if (!authState.isAdmin) {
    redirect("/dashboard");
  }

  let data = emptyData;

  try {
    data = await getAdminDashboardData();
  } catch {
    data = emptyData;
  }

  return <AdminDashboardView initialData={data} />;
}
