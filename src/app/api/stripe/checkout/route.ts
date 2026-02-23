import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getCottagesByIds } from "@/lib/cottagesDb";
import { getServerMessage } from "@/lib/i18n/messages";
import { defaultLocale } from "@/lib/i18n/types";
import { getStripeClient } from "@/lib/stripe";

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().uuid(),
        quantity: z.number().int().min(1).max(10)
      })
    )
    .min(1)
});

export async function POST(request: NextRequest) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: getServerMessage(defaultLocale, "invalidPayload") },
      { status: 400 }
    );
  }

  const parsed = checkoutSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: getServerMessage(defaultLocale, "invalidPayload") },
      { status: 400 }
    );
  }

  try {
    const cottageIds = parsed.data.items.map((item) => item.id);
    const cottages = await getCottagesByIds(cottageIds);
    const cottageMap = new Map(cottages.map((cottage) => [cottage.id, cottage]));

    const lineItems = parsed.data.items
      .map((item) => {
        const cottage = cottageMap.get(item.id);

        if (!cottage) {
          return null;
        }

        return {
          quantity: item.quantity,
          price_data: {
            currency: "gel",
            unit_amount: cottage.priceGel * 100,
            product_data: {
              name: cottage.titleKa,
              description: cottage.descriptionKa,
              images: [cottage.imageUrl]
            }
          }
        };
      })
      .filter((lineItem) => lineItem !== null);

    if (lineItems.length === 0) {
      return NextResponse.json(
        { error: getServerMessage(defaultLocale, "invalidPayload") },
        { status: 400 }
      );
    }

    const stripe = getStripeClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: lineItems,
      success_url: `${siteUrl}/dashboard?checkout=success`,
      cancel_url: `${siteUrl}/cottages?checkout=cancel`,
      allow_promotion_codes: true,
      billing_address_collection: "required"
    });

    if (!session.url) {
      return NextResponse.json(
        { error: getServerMessage(defaultLocale, "genericServerError") },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: session.url });
  } catch {
    return NextResponse.json(
      { error: getServerMessage(defaultLocale, "genericServerError") },
      { status: 500 }
    );
  }
}
