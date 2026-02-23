import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

import { getEnv } from "@/lib/env";
import { completePaymentFromSession } from "@/lib/marketplace";
import { getStripeClient } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const rawBody = await request.text();
  const stripe = getStripeClient();
  const webhookSecret = getEnv("STRIPE_WEBHOOK_SECRET");

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const paymentIntentId =
      typeof session.payment_intent === "string" ? session.payment_intent : null;

    if (session.id) {
      await completePaymentFromSession({
        stripeSessionId: session.id,
        stripePaymentIntentId: paymentIntentId
      });
    }
  }

  return NextResponse.json({ received: true });
}
