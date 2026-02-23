import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getRouteAuthState } from "@/lib/auth/serverState";
import { georgianCities, getUserListingStats, type ListingTier } from "@/lib/marketplace";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/server";

const createListingSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(20).max(5000),
  phone: z.string().trim().min(6).max(30),
  city: z.string().trim().refine((value) => georgianCities.includes(value as never)),
  pricePerNight: z.number().int().min(0),
  imageUrl: z.string().url().refine((value) => value.startsWith("https://res.cloudinary.com/")),
  requestedTier: z.enum(["normal", "vip", "vip_plus", "premium"]).optional()
});

export async function POST(request: NextRequest) {
  const authState = await getRouteAuthState(request);

  if (!authState.isLoggedIn || !authState.userId) {
    return NextResponse.json({ error: "ავტორიზაცია საჭიროა" }, { status: 401 });
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "არასწორი მოთხოვნა" }, { status: 400 });
  }

  const parsed = createListingSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "ვალიდაცია ვერ გავიდა" }, { status: 400 });
  }

  const stats = await getUserListingStats(authState.userId);

  if (stats.activeCount >= stats.limitCount) {
    return NextResponse.json(
      {
        error: "გააქტიურე VIP და დაამატე მეტი კოტეჯი",
        code: "LIMIT_REACHED"
      },
      { status: 409 }
    );
  }

  const response = NextResponse.json({ ok: true });
  const supabase = createRouteHandlerSupabaseClient(request, response);

  const insertPayload = {
    user_id: authState.userId,
    title: parsed.data.title,
    description: parsed.data.description,
    phone: parsed.data.phone,
    city: parsed.data.city,
    price_per_night: parsed.data.pricePerNight,
    image_url: parsed.data.imageUrl,
    tier: "normal" as ListingTier,
    status: "active" as const
  };

  const { data, error } = await supabase.from("listings").insert(insertPayload).select("id").single();

  if (error || !data?.id) {
    return NextResponse.json({ error: "ლისტინგის დამატება ვერ შესრულდა" }, { status: 500 });
  }

  const requestedTier = parsed.data.requestedTier ?? "normal";

  return NextResponse.json({
    listingId: data.id,
    needsTagPurchase: requestedTier !== "normal",
    requestedTier
  });
}
