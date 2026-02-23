import { CottagesCatalog } from "@/components/cottages/CottagesCatalog";
import { getPublishedCottages, type Cottage } from "@/lib/cottagesDb";

type CottagesPageProps = {
  searchParams: Promise<{
    search?: string;
  }>;
};

export default async function CottagesPage({ searchParams }: CottagesPageProps) {
  const params = await searchParams;
  const initialSearch = typeof params.search === "string" ? params.search : "";

  let cottages: Cottage[] = [];

  try {
    cottages = await getPublishedCottages();
  } catch {
    cottages = [];
  }

  return <CottagesCatalog cottages={cottages} initialSearch={initialSearch} />;
}
