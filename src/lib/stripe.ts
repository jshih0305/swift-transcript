import Stripe from "stripe";

let client: Stripe | null = null;

// Server-only Stripe client. Created on first use so `next build` doesn't need the key.
// The key is a sandbox `sk_test_*` key in this course; the key itself decides test vs live.
export function getStripe(): Stripe {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is required");
    // Pin the API version so SDK upgrades never change request/response shapes silently.
    client = new Stripe(key, { apiVersion: "2026-08-26.dahlia" });
  }
  return client;
}
