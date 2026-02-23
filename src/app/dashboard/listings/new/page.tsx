import { redirect } from "next/navigation";

export default function LegacyDashboardNewListingPage() {
  redirect("/listings/new");
}
