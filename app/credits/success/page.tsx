import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCreditsBalance } from "@/lib/credits";
import { getStripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { CreditsSuccessPage } from "@/views/CreditsSuccessPage";

export const metadata: Metadata = {
  title: "Payment received — Video Speed Reader",
  robots: { index: false, follow: false },
};

// UX only: this page never grants credits. The Stripe webhook does; this page refreshes
// until the purchase row for this Checkout Session shows up in the user's ledger.
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const { session_id: sessionId } = await searchParams;
  let credited = false;
  let purchased: number | null = null;

  if (sessionId?.startsWith("cs_")) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sessionId);
      const paymentIntentId =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id;
      if (session.client_reference_id === user.id && paymentIntentId) {
        purchased = Number(session.metadata?.["credits"]) || null;
        const { data } = await supabase
          .from("credit_transactions")
          .select("id")
          .eq("user_id", user.id)
          .eq("stripe_payment_intent_id", paymentIntentId)
          .maybeSingle();
        credited = Boolean(data);
      }
    } catch (err) {
      console.error("could not load checkout session", err);
    }
  }

  return (
    <CreditsSuccessPage
      credits={await getCreditsBalance(supabase, user.id)}
      credited={credited}
      purchased={purchased}
    />
  );
}
