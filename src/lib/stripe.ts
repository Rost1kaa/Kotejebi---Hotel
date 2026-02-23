import Stripe from "stripe";

import { getEnv } from "@/lib/env";

let stripeClient: Stripe | undefined;

export function getStripeClient() {
  if (!stripeClient) {
    stripeClient = new Stripe(getEnv("STRIPE_SECRET_KEY"), {
      apiVersion: "2026-01-28.clover"
    });
  }

  return stripeClient;
}
