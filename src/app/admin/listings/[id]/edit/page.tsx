import { redirect } from "next/navigation";

import { EditListingForm } from "@/components/marketplace/EditListingForm";
import { getServerAuthState } from "@/lib/auth/serverState";
import { getListingByIdAsAdmin } from "@/lib/adminDashboard";

type AdminEditListingPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AdminEditListingPage({
  params
}: AdminEditListingPageProps) {
  const authState = await getServerAuthState();

  if (!authState.isLoggedIn) {
    redirect("/login?next=/admin");
  }

  if (!authState.isAdmin) {
    redirect("/dashboard");
  }

  const { id } = await params;
  const listing = await getListingByIdAsAdmin(id);

  if (!listing) {
    redirect("/admin");
  }

  return (
    <EditListingForm
      listing={listing}
      submitEndpoint={`/api/admin/marketplace/listings/${id}/content`}
      successRedirect="/admin"
      backHref="/admin"
      backLabel={{
        ka: "ადმინ პანელში დაბრუნება",
        en: "Back to admin panel"
      }}
    />
  );
}
