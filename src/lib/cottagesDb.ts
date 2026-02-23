import { getDbPool } from "@/lib/db";

export type Cottage = {
  id: string;
  slug: string;
  titleKa: string;
  titleEn: string | null;
  descriptionKa: string;
  descriptionEn: string | null;
  locationKa: string;
  locationEn: string | null;
  category: string;
  priceGel: number;
  allergens: string[];
  amenities: string[];
  imageUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: string;
};

type CottageRow = {
  id: string;
  slug: string;
  title_ka: string;
  title_en: string | null;
  description_ka: string;
  description_en: string | null;
  location_ka: string;
  location_en: string | null;
  category: string;
  price_gel: number;
  allergens: string[] | null;
  amenities: string[] | null;
  image_url: string;
  is_featured: boolean;
  is_published: boolean;
  created_at: Date;
};

function mapRow(row: CottageRow): Cottage {
  return {
    id: row.id,
    slug: row.slug,
    titleKa: row.title_ka,
    titleEn: row.title_en,
    descriptionKa: row.description_ka,
    descriptionEn: row.description_en,
    locationKa: row.location_ka,
    locationEn: row.location_en,
    category: row.category,
    priceGel: row.price_gel,
    allergens: row.allergens ?? [],
    amenities: row.amenities ?? [],
    imageUrl: row.image_url,
    isFeatured: row.is_featured,
    isPublished: row.is_published,
    createdAt: row.created_at.toISOString()
  };
}

export async function getPublishedCottages() {
  const query = `
    select
      id,
      slug,
      title_ka,
      title_en,
      description_ka,
      description_en,
      location_ka,
      location_en,
      category,
      price_gel,
      allergens,
      amenities,
      image_url,
      is_featured,
      is_published,
      created_at
    from public.cottages
    where is_published = true
    order by created_at desc
  `;

  const { rows } = await getDbPool().query<CottageRow>(query);
  return rows.map(mapRow);
}

export async function getFeaturedCottages(limit = 6) {
  const query = `
    select
      id,
      slug,
      title_ka,
      title_en,
      description_ka,
      description_en,
      location_ka,
      location_en,
      category,
      price_gel,
      allergens,
      amenities,
      image_url,
      is_featured,
      is_published,
      created_at
    from public.cottages
    where is_published = true
      and is_featured = true
    order by created_at desc
    limit $1
  `;

  const { rows } = await getDbPool().query<CottageRow>(query, [limit]);
  return rows.map(mapRow);
}

export async function getAdminCottages() {
  const query = `
    select
      id,
      slug,
      title_ka,
      title_en,
      description_ka,
      description_en,
      location_ka,
      location_en,
      category,
      price_gel,
      allergens,
      amenities,
      image_url,
      is_featured,
      is_published,
      created_at
    from public.cottages
    order by created_at desc
  `;

  const { rows } = await getDbPool().query<CottageRow>(query);
  return rows.map(mapRow);
}

export async function getCottagesByIds(ids: string[]) {
  if (ids.length === 0) {
    return [];
  }

  const query = `
    select
      id,
      slug,
      title_ka,
      title_en,
      description_ka,
      description_en,
      location_ka,
      location_en,
      category,
      price_gel,
      allergens,
      amenities,
      image_url,
      is_featured,
      is_published,
      created_at
    from public.cottages
    where id = any($1::uuid[])
      and is_published = true
  `;

  const { rows } = await getDbPool().query<CottageRow>(query, [ids]);
  return rows.map(mapRow);
}

export type CreateCottageInput = {
  slug: string;
  titleKa: string;
  titleEn?: string | null;
  descriptionKa: string;
  descriptionEn?: string | null;
  locationKa: string;
  locationEn?: string | null;
  category: string;
  priceGel: number;
  allergens?: string[];
  amenities?: string[];
  imageUrl: string;
  isFeatured?: boolean;
  isPublished?: boolean;
  createdBy: string;
};

export async function insertCottage(input: CreateCottageInput) {
  const query = `
    insert into public.cottages (
      slug,
      title_ka,
      title_en,
      description_ka,
      description_en,
      location_ka,
      location_en,
      category,
      price_gel,
      allergens,
      amenities,
      image_url,
      is_featured,
      is_published,
      created_by
    )
    values (
      $1, $2, $3, $4, $5,
      $6, $7, $8, $9, $10,
      $11, $12, $13, $14, $15
    )
    returning
      id,
      slug,
      title_ka,
      title_en,
      description_ka,
      description_en,
      location_ka,
      location_en,
      category,
      price_gel,
      allergens,
      amenities,
      image_url,
      is_featured,
      is_published,
      created_at
  `;

  const values = [
    input.slug,
    input.titleKa,
    input.titleEn ?? null,
    input.descriptionKa,
    input.descriptionEn ?? null,
    input.locationKa,
    input.locationEn ?? null,
    input.category,
    input.priceGel,
    input.allergens ?? [],
    input.amenities ?? [],
    input.imageUrl,
    input.isFeatured ?? false,
    input.isPublished ?? true,
    input.createdBy
  ];

  const { rows } = await getDbPool().query<CottageRow>(query, values);
  return mapRow(rows[0]);
}
