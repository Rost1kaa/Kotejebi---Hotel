import { redirect } from "next/navigation";

import { EditListingForm } from "@/components/marketplace/EditListingForm";
import { getServerAuthState } from "@/lib/auth/serverState";
import { getUserListingById } from "@/lib/marketplace";

type EditListingPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditListingPage({ params }: EditListingPageProps) {
  const authState = await getServerAuthState();

  if (!authState.isLoggedIn || !authState.userId) {
    redirect("/login");
  }

  const { id } = await params;
  const listing = await getUserListingById(authState.userId, id);

  if (!listing) {
    redirect("/dashboard");
  }

  return <EditListingForm listing={listing} />;
}
