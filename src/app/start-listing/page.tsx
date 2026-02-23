import { redirect } from "next/navigation";

import { getServerAuthState } from "@/lib/auth/serverState";

export default async function StartListingPage() {
  const authState = await getServerAuthState();

  if (authState.isLoggedIn) {
    redirect("/dashboard/listings/new");
  }

  redirect("/register");
}
