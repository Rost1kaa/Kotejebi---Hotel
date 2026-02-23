import { redirect } from "next/navigation";

import { UserDashboardView } from "@/components/dashboard/UserDashboardView";
import { getServerAuthState } from "@/lib/auth/serverState";
import { getUserListingStats, getUserListings } from "@/lib/marketplace";

type DashboardListings = Awaited<ReturnType<typeof getUserListings>>;
type DashboardStats = Awaited<ReturnType<typeof getUserListingStats>>;

export default async function DashboardPage() {
  const authState = await getServerAuthState();

  if (!authState.isLoggedIn || !authState.userId) {
    redirect("/login");
  }

  let listings: DashboardListings = [];
  let stats: DashboardStats = {
    vipTier: "free" as const,
    vipExpiresAt: null as string | null,
    activeCount: 0,
    limitCount: 2
  };

  try {
    [listings, stats] = await Promise.all([
      getUserListings(authState.userId),
      getUserListingStats(authState.userId)
    ]);
  } catch {
    listings = [];
    stats = {
      vipTier: "free",
      vipExpiresAt: null,
      activeCount: 0,
      limitCount: 2
    };
  }

  const userName = authState.fullName ?? authState.email?.split("@")[0] ?? "მომხმარებელი";

  return (
    <UserDashboardView
      userName={userName}
      userEmail={authState.email ?? ""}
      listings={listings}
      stats={stats}
    />
  );
}
