import { UserDashboardView } from "@/components/dashboard/UserDashboardView";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  let userName = "მომხმარებელი";
  let userEmail = "";

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (user) {
      userName =
        typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : user.email?.split("@")[0] ?? userName;
      userEmail = user.email ?? "";
    }
  } catch {
    // Keep dashboard usable even if env vars are missing locally.
  }

  return <UserDashboardView userName={userName} userEmail={userEmail} />;
}
