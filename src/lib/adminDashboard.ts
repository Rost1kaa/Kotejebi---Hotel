import "server-only";

import { getDbPool } from "@/lib/db";
import type { ListingStatus, ListingTier } from "@/lib/marketplace/shared";

type AdminStatsRow = {
  total_users: number;
  total_listings: number;
  pending_listings: number;
};

type AdminListingRow = {
  id: string;
  title: string;
  city: string;
  status: ListingStatus;
  tier: ListingTier;
  created_at: Date;
  owner_email: string | null;
};

type AdminUserRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: string | null;
  listing_count: number;
  created_at: Date;
};

export type AdminDashboardListing = {
  id: string;
  title: string;
  city: string;
  status: ListingStatus;
  tier: ListingTier;
  ownerEmail: string | null;
  createdAt: string;
};

export type AdminDashboardUser = {
  id: string;
  email: string | null;
  fullName: string | null;
  role: "user" | "admin";
  listingCount: number;
  createdAt: string;
};

export type AdminDashboardData = {
  stats: {
    totalUsers: number;
    totalListings: number;
    pendingListings: number;
  };
  listings: AdminDashboardListing[];
  users: AdminDashboardUser[];
};

function mapListingRow(row: AdminListingRow): AdminDashboardListing {
  return {
    id: row.id,
    title: row.title,
    city: row.city,
    status: row.status,
    tier: row.tier,
    ownerEmail: row.owner_email,
    createdAt: row.created_at.toISOString()
  };
}

function mapUserRow(row: AdminUserRow): AdminDashboardUser {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role === "admin" ? "admin" : "user",
    listingCount: row.listing_count,
    createdAt: row.created_at.toISOString()
  };
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const [statsResult, listingsResult, usersResult] = await Promise.all([
    getDbPool().query<AdminStatsRow>(`
      select
        (select count(*)::int from public.profiles) as total_users,
        (select count(*)::int from public.listings) as total_listings,
        (select count(*)::int from public.listings where status <> 'active') as pending_listings
    `),
    getDbPool().query<AdminListingRow>(`
      select
        l.id,
        l.title,
        l.city,
        l.status,
        l.tier,
        l.created_at,
        p.email as owner_email
      from public.listings l
      left join public.profiles p on p.id = l.user_id
      order by l.created_at desc
      limit 200
    `),
    getDbPool().query<AdminUserRow>(`
      select
        p.id,
        p.email,
        p.full_name,
        p.role,
        p.created_at,
        coalesce(count(l.id), 0)::int as listing_count
      from public.profiles p
      left join public.listings l on l.user_id = p.id
      group by p.id
      order by p.created_at desc
      limit 200
    `)
  ]);

  const statsRow = statsResult.rows[0] ?? {
    total_users: 0,
    total_listings: 0,
    pending_listings: 0
  };

  return {
    stats: {
      totalUsers: statsRow.total_users,
      totalListings: statsRow.total_listings,
      pendingListings: statsRow.pending_listings
    },
    listings: listingsResult.rows.map(mapListingRow),
    users: usersResult.rows.map(mapUserRow)
  };
}

export async function updateListingStatusAsAdmin(listingId: string, status: ListingStatus) {
  const query = `
    update public.listings
    set
      status = $2::public.listing_status,
      updated_at = now()
    where id = $1
    returning id
  `;

  const { rows } = await getDbPool().query<{ id: string }>(query, [listingId, status]);
  return rows.length > 0;
}

export async function deleteListingAsAdmin(listingId: string) {
  const { rows } = await getDbPool().query<{ id: string }>(
    `
      delete from public.listings
      where id = $1
      returning id
    `,
    [listingId]
  );

  return rows.length > 0;
}

export async function updateUserRoleAsAdmin(userId: string, role: "user" | "admin") {
  const isAdmin = role === "admin";
  const query = `
    update public.profiles
    set
      role = $2,
      is_admin = $3,
      updated_at = now()
    where id = $1
    returning id
  `;

  const { rows } = await getDbPool().query<{ id: string }>(query, [userId, role, isAdmin]);
  return rows.length > 0;
}
