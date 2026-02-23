export const georgianCities = [
  "თბილისი",
  "ბათუმი",
  "ქუთაისი",
  "რუსთავი",
  "გორი",
  "ზუგდიდი",
  "თელავი",
  "მცხეთა",
  "ბორჯომი",
  "ბაკურიანი",
  "გუდაური",
  "მესტია",
  "ყაზბეგი"
] as const;

export type ListingTier = "normal" | "vip" | "vip_plus" | "premium";
export type VipTier = "free" | "vip" | "vip_plus" | "premium";
export type ListingStatus = "active" | "archived";
export type PaymentType = "vip_upgrade" | "listing_tag";

export type MarketplaceListing = {
  id: string;
  userId: string;
  title: string;
  description: string;
  phone: string;
  city: string;
  pricePerNight: number;
  imageUrl: string;
  tier: ListingTier;
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
};

export const listingTierPriority: Record<ListingTier, number> = {
  premium: 4,
  vip_plus: 3,
  vip: 2,
  normal: 1
};

export const paidTierPricesGel: Record<Exclude<ListingTier, "normal">, number> = {
  vip: 1,
  vip_plus: 3,
  premium: 5
};
