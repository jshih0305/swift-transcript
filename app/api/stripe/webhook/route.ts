import { NextResponse } from "next/server";
import type Stripe from "stripe";

import { getStripe } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase/service";

// Stripe -> app. The only place credits are granted. middleware.ts excludes this path so the
// request body reaches us untouched and no auth redirect happens.
export async function POST(req: Request) {
  // Raw body: the signature is over the exact bytes, so never parse JSON first.
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  if (!sig) return new NextResponse("no signature", { status: 400 });

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error("webhook signature verification failed", err);
    return new NextResponse("invalid signature", { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true, ignored: event.type });
  }

  const session = event.data.object;
  if (session.payment_status !== "paid") {
    return NextResponse.json({ received: true, unpaid: true });
  }

  const userId = session.metadata?.["user_id"];
  const productId = session.metadata?.["product_id"];
  const credits = Number(session.metadata?.["credits"]);
  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id;
  if (!userId || !productId || !credits || !paymentIntentId) {
    console.error("missing required fields", { userId, productId, credits, paymentIntentId });
    return new NextResponse("missing metadata", { status: 400 });
  }

  const svc = createServiceClient();

  // Ledger row and balance change in one transaction. If anything fails, neither is saved and
  // Stripe's retry starts clean; a repeated payment_intent hits the unique index (23505).
  const { data: newBalance, error } = await svc.rpc("apply_credit_transaction", {
    p_user_id: userId,
    p_amount: credits,
    p_type: "purchase",
    p_description: `Purchased ${credits} credits`,
    p_payment_intent_id: paymentIntentId,
  });
  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ received: true, duplicate: true });
    }
    console.error("credit purchase failed", error);
    return new NextResponse("credit purchase failed", { status: 500 });
  }

  console.log("credited", { userId, credits, paymentIntentId, newBalance });
  return NextResponse.json({ received: true, credited: credits });
}
