import "server-only";

import { getDbPool } from "@/lib/db";
import {
  georgianCities,
  listingTierPriority,
  paidTierPricesGel,
  type ListingStatus,
  type ListingTier,
  type MarketplaceListing,
  type PaymentType,
  type VipTier
} from "@/lib/marketplace/shared";

export {
  georgianCities,
  listingTierPriority,
  paidTierPricesGel,
  type ListingStatus,
  type ListingTier,
  type MarketplaceListing,
  type PaymentType,
  type VipTier
};

type ListingRow = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  phone: string;
  city: string;
  price_per_night: number;
  image_url: string;
  tier: ListingTier;
  status: ListingStatus;
  created_at: Date;
  updated_at: Date;
};

type UserListingStatsRow = {
  vip_tier: VipTier;
  vip_expires_at: Date | null;
  active_count: number;
  limit_count: number;
};

function mapListingRow(row: ListingRow): MarketplaceListing {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    phone: row.phone,
    city: row.city,
    pricePerNight: row.price_per_night,
    imageUrl: row.image_url,
    tier: row.tier,
    status: row.status,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString()
  };
}

function listingSelectionQuery() {
  return `
    select
      id,
      user_id,
      title,
      description,
      phone,
      city,
      price_per_night,
      image_url,
      tier,
      status,
      created_at,
      updated_at
    from public.listings
  `;
}

function priorityOrderSql() {
  return `
    order by
      case tier
        when 'premium' then 4
        when 'vip_plus' then 3
        when 'vip' then 2
        else 1
      end desc,
      created_at desc
  `;
}

export async function getListingsByCity(city: string) {
  const query = `
    ${listingSelectionQuery()}
    where status = 'active'
      and city = $1
    ${priorityOrderSql()}
  `;

  const { rows } = await getDbPool().query<ListingRow>(query, [city]);
  return rows.map(mapListingRow);
}

export async function getLatestListings(limit = 6) {
  const query = `
    ${listingSelectionQuery()}
    where status = 'active'
    ${priorityOrderSql()}
    limit $1
  `;

  const { rows } = await getDbPool().query<ListingRow>(query, [limit]);
  return rows.map(mapListingRow);
}

export async function getUserListings(userId: string) {
  const query = `
    ${listingSelectionQuery()}
    where user_id = $1
    order by created_at desc
  `;

  const { rows } = await getDbPool().query<ListingRow>(query, [userId]);
  return rows.map(mapListingRow);
}

export async function getUserListingById(userId: string, listingId: string) {
  const query = `
    ${listingSelectionQuery()}
    where user_id = $1
      and id = $2
    limit 1
  `;

  const { rows } = await getDbPool().query<ListingRow>(query, [userId, listingId]);
  if (rows.length === 0) {
    return null;
  }

  return mapListingRow(rows[0]);
}

export async function getUserListingStats(userId: string) {
  const query = `
    select
      p.vip_tier,
      p.vip_expires_at,
      (
        select count(*)
        from public.listings l
        where l.user_id = p.id
          and l.status = 'active'
      )::int as active_count,
      public.listing_limit_for_user(p.id) as limit_count
    from public.profiles p
    where p.id = $1
    limit 1
  `;

  const { rows } = await getDbPool().query<UserListingStatsRow>(query, [userId]);

  if (rows.length === 0) {
    return {
      vipTier: "free" as VipTier,
      vipExpiresAt: null as string | null,
      activeCount: 0,
      limitCount: 2
    };
  }

  const row = rows[0];
  return {
    vipTier: row.vip_tier,
    vipExpiresAt: row.vip_expires_at ? row.vip_expires_at.toISOString() : null,
    activeCount: row.active_count,
    limitCount: row.limit_count
  };
}

export async function createPendingPayment(input: {
  userId: string;
  listingId: string | null;
  type: PaymentType;
  tier: Exclude<ListingTier, "normal">;
  amountGel: number;
  stripeSessionId: string;
}) {
  const query = `
    insert into public.payments (
      user_id,
      listing_id,
      type,
      tier,
      amount_gel,
      status,
      stripe_session_id
    )
    values ($1, $2, $3, $4, $5, 'pending', $6)
    returning id
  `;

  await getDbPool().query(query, [
    input.userId,
    input.listingId,
    input.type,
    input.tier,
    input.amountGel,
    input.stripeSessionId
  ]);
}

export async function completePaymentFromSession(input: {
  stripeSessionId: string;
  stripePaymentIntentId: string | null;
}) {
  const client = await getDbPool().connect();

  try {
    await client.query("begin");

    const paymentQuery = `
      update public.payments
      set status = 'completed',
          stripe_payment_intent_id = $2,
          updated_at = now()
      where stripe_session_id = $1
      returning user_id, listing_id, type, tier
    `;

    const { rows } = await client.query<{
      user_id: string;
      listing_id: string | null;
      type: PaymentType;
      tier: Exclude<ListingTier, "normal">;
    }>(paymentQuery, [input.stripeSessionId, input.stripePaymentIntentId]);

    if (rows.length === 0) {
      await client.query("rollback");
      return { applied: false };
    }

    const payment = rows[0];

    if (payment.type === "vip_upgrade") {
      const profileQuery = `
        update public.profiles
        set vip_tier = $2::public.vip_tier,
            vip_expires_at = now() + interval '30 days',
            updated_at = now()
        where id = $1
      `;

      await client.query(profileQuery, [payment.user_id, payment.tier]);
    } else if (payment.type === "listing_tag" && payment.listing_id) {
      const listingQuery = `
        update public.listings
        set tier = $2::public.listing_tier,
            updated_at = now()
        where id = $1
          and user_id = $3
      `;

      await client.query(listingQuery, [payment.listing_id, payment.tier, payment.user_id]);
    }

    await client.query("commit");
    return { applied: true };
  } catch {
    await client.query("rollback");
    throw new Error("Failed to complete payment");
  } finally {
    client.release();
  }
}
