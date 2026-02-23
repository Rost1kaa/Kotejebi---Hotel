import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getRouteAuthState } from "@/lib/auth/serverState";
import {
  createPendingPayment,
  getUserListingById,
  paidTierPricesGel,
  type PaymentType
} from "@/lib/marketplace";
import { getStripeClient } from "@/lib/stripe";

const checkoutSchema = z.object({
  type: z.enum(["vip_upgrade", "listing_tag"]),
  tier: z.enum(["vip", "vip_plus", "premium"]),
  listingId: z.string().uuid().optional()
});

const tierRank = {
  normal: 0,
  vip: 1,
  vip_plus: 2,
  premium: 3
} as const;

function getTierLabel(tier: "vip" | "vip_plus" | "premium") {
  if (tier === "vip_plus") {
    return "VIP+";
  }
  if (tier === "premium") {
    return "Premium";
  }
  return "VIP";
}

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

  const parsed = checkoutSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "ვალიდაცია ვერ გავიდა" }, { status: 400 });
  }

  const tier = parsed.data.tier;
  const amountGel = paidTierPricesGel[tier];
  const type = parsed.data.type as PaymentType;

  let listingId: string | null = null;

  if (type === "listing_tag") {
    if (!parsed.data.listingId) {
      return NextResponse.json({ error: "ლისტინგი აუცილებელია" }, { status: 400 });
    }

    const listing = await getUserListingById(authState.userId, parsed.data.listingId);
    if (!listing) {
      return NextResponse.json({ error: "ლისტინგი ვერ მოიძებნა" }, { status: 404 });
    }

    if (tierRank[tier] <= tierRank[listing.tier]) {
      return NextResponse.json(
        { error: "არჩეული ტეგი მიმდინარე ტეგზე მაღალი უნდა იყოს" },
        { status: 400 }
      );
    }

    listingId = listing.id;
  }

  const stripe = getStripeClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;

  const name =
    type === "vip_upgrade"
      ? `${getTierLabel(tier)} გამოწერა`
      : `${getTierLabel(tier)} ტეგი ლისტინგისთვის`;

  const description =
    type === "vip_upgrade"
      ? "VIP პაკეტი ლისტინგების ლიმიტის გასაზრდელად"
      : "ლისტინგის პრიორიტეტული გამოჩენა ქალაქის შედეგებში";

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "gel",
            unit_amount: amountGel * 100,
            product_data: {
              name,
              description
            }
          }
        }
      ],
      metadata: {
        type,
        tier,
        user_id: authState.userId,
        listing_id: listingId ?? ""
      },
      success_url: `${siteUrl}/dashboard?payment=success`,
      cancel_url: `${siteUrl}/dashboard?payment=cancelled`
    });

    if (!session.url || !session.id) {
      return NextResponse.json({ error: "გადახდის სესია ვერ შეიქმნა" }, { status: 500 });
    }

    await createPendingPayment({
      userId: authState.userId,
      listingId,
      type,
      tier,
      amountGel,
      stripeSessionId: session.id
    });

    return NextResponse.json({ url: session.url });
  } catch {
    return NextResponse.json({ error: "გადახდის ინიციალიზაცია ვერ შესრულდა" }, { status: 500 });
  }
}
