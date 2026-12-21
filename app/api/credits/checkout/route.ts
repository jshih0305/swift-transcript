import { NextResponse } from "next/server";

import { getStripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

// Creates a Stripe Checkout Session for one credit pack. Credits are granted only by the
// webhook (app/api/stripe/webhook), never here or on the success page.
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { product_id?: string };
  if (!body.product_id) {
    return NextResponse.json({ error: "product_id required" }, { status: 400 });
  }

  const { data: product } = await supabase
    .from("credit_products")
    .select("id, name, credits, stripe_price_id")
    .eq("id", body.product_id)
    .eq("active", true)
    .maybeSingle();
  if (!product?.stripe_price_id) {
    return NextResponse.json({ error: "unknown product" }, { status: 400 });
  }

  // Build redirect URLs from the caller's origin so this works on any domain (M3 custom domain too).
  const origin =
    req.headers.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [{ price: product.stripe_price_id, quantity: 1 }],
    success_url: `${origin}/credits/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/credits`,
    client_reference_id: user.id,
    ...(user.email ? { customer_email: user.email } : {}),
    metadata: {
      user_id: user.id,
      product_id: product.id,
      credits: String(product.credits),
    },
  });

  return NextResponse.json({ url: session.url });
}
