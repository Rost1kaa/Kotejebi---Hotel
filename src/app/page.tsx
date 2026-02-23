import { HomePageView } from "@/components/home/HomePageView";
import { getFeaturedCottages, type Cottage } from "@/lib/cottagesDb";

export default async function HomePage() {
  let featuredCottages: Cottage[] = [];

  try {
    featuredCottages = await getFeaturedCottages(6);
  } catch {
    featuredCottages = [];
  }

  return <HomePageView featuredCottages={featuredCottages} />;
}
