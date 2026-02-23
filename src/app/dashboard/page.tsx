import { redirect } from "next/navigation";

import { UserDashboardView } from "@/components/dashboard/UserDashboardView";
import { getUserListingStats, getUserListings } from "@/lib/marketplace";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/login");
    }

    const [listings, stats] = await Promise.all([
      getUserListings(user.id),
      getUserListingStats(user.id)
    ]);

    const userName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : user.email?.split("@")[0] ?? "მომხმარებელი";

    return (
      <UserDashboardView
        userName={userName}
        userEmail={user.email ?? ""}
        listings={listings}
        stats={stats}
      />
    );
  } catch {
    redirect("/login");
  }
}
