import "server-only";

import { getDbPool } from "@/lib/db";
import type { VipTier } from "@/lib/marketplace/shared";

type ProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  role: string | null;
  vip_tier: VipTier | null;
};

export type AccountProfile = {
  id: string;
  email: string | null;
  fullName: string | null;
  phone: string | null;
  role: "user" | "admin";
  vipTier: VipTier;
};

export async function getUserAccountProfile(userId: string): Promise<AccountProfile | null> {
  const query = `
    select
      id,
      email,
      full_name,
      phone,
      role,
      vip_tier
    from public.profiles
    where id = $1
    limit 1
  `;

  const { rows } = await getDbPool().query<ProfileRow>(query, [userId]);

  if (rows.length === 0) {
    return null;
  }

  const row = rows[0];

  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    phone: row.phone,
    role: row.role === "admin" ? "admin" : "user",
    vipTier: row.vip_tier ?? "free"
  };
}

export async function updateUserAccountProfile(
  userId: string,
  input: {
    fullName: string;
    phone: string | null;
  }
) {
  const query = `
    update public.profiles
    set
      full_name = $2,
      phone = $3,
      updated_at = now()
    where id = $1
    returning
      id,
      email,
      full_name,
      phone,
      role,
      vip_tier
  `;

  const { rows } = await getDbPool().query<ProfileRow>(query, [
    userId,
    input.fullName,
    input.phone,
  ]);

  if (rows.length === 0) {
    return null;
  }

  const row = rows[0];
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    phone: row.phone,
    role: row.role === "admin" ? "admin" : "user",
    vipTier: row.vip_tier ?? "free"
  } as AccountProfile;
}
