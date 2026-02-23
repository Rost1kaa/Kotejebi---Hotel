import { CottagesCatalog } from "@/components/cottages/CottagesCatalog";
import { georgianCities, getListingsByCity, type MarketplaceListing } from "@/lib/marketplace";

type CottagesPageProps = {
  searchParams: Promise<{
    city?: string;
    q?: string;
  }>;
};

export default async function CottagesPage({ searchParams }: CottagesPageProps) {
  const params = await searchParams;
  const initialCity =
    typeof params.city === "string" && georgianCities.includes(params.city as never)
      ? params.city
      : "";
  const initialQuery = typeof params.q === "string" ? params.q : "";

  let listings: MarketplaceListing[] = [];

  if (initialCity) {
    try {
      listings = await getListingsByCity(initialCity);
    } catch {
      listings = [];
    }
  }

  return (
    <CottagesCatalog
      listings={listings}
      initialCity={initialCity}
      initialQuery={initialQuery}
    />
  );
}
