import { HomePageView } from "@/components/home/HomePageView";
import { getLatestListings, type MarketplaceListing } from "@/lib/marketplace";

export default async function HomePage() {
  let featuredListings: MarketplaceListing[] = [];

  try {
    featuredListings = await getLatestListings(6);
  } catch {
    featuredListings = [];
  }

  return <HomePageView featuredListings={featuredListings} />;
}
