import { redirect } from "next/navigation";

import { UserDashboardView } from "@/components/dashboard/UserDashboardView";
import { getUserAccountProfile } from "@/lib/account";
import { getServerAuthState } from "@/lib/auth/serverState";
import { getUserListingStats, getUserListings } from "@/lib/marketplace";

type DashboardListings = Awaited<ReturnType<typeof getUserListings>>;
type DashboardStats = Awaited<ReturnType<typeof getUserListingStats>>;

const emptyStats: DashboardStats = {
  vipTier: "free",
  vipExpiresAt: null,
  activeCount: 0,
  limitCount: 2
};

export default async function DashboardPage() {
  const authState = await getServerAuthState();

  if (!authState.isLoggedIn || !authState.userId) {
    redirect("/login?next=/dashboard");
  }

  let listings: DashboardListings = [];
  let stats: DashboardStats = emptyStats;
  let phone: string | null = null;
  let fullName = authState.fullName ?? "";

  try {
    const [listingsResult, statsResult] = await Promise.all([
      getUserListings(authState.userId),
      getUserListingStats(authState.userId)
    ]);

    listings = listingsResult;
    stats = statsResult;

    try {
      const profile = await getUserAccountProfile(authState.userId);
      fullName = profile?.fullName ?? fullName;
      phone = profile?.phone ?? null;
    } catch {
      phone = null;
    }
  } catch {
    listings = [];
    stats = emptyStats;
  }

  const userName = fullName || authState.email?.split("@")[0] || "მომხმარებელი";

  return (
    <UserDashboardView
      userName={userName}
      userEmail={authState.email ?? ""}
      userPhone={phone}
      listings={listings}
      stats={stats}
    />
  );
}
