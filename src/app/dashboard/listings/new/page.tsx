import { redirect } from "next/navigation";

import { CreateListingForm } from "@/components/marketplace/CreateListingForm";
import { getServerAuthState } from "@/lib/auth/serverState";

export default async function NewListingPage() {
  const authState = await getServerAuthState();

  if (!authState.isLoggedIn) {
    redirect("/login?next=/dashboard/listings/new");
  }

  return <CreateListingForm />;
}
