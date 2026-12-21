import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { CreditsPage } from "@/views/CreditsPage";

export const metadata: Metadata = {
  title: "Credits — Video Speed Reader",
  description: "Your credit balance, credit packs and transaction history.",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  // RLS limits profiles and transactions to the user's own rows.
  const [{ data: profile }, { data: products }, { data: transactions }] = await Promise.all([
    supabase.from("profiles").select("credits_balance").eq("id", user.id).maybeSingle(),
    supabase
      .from("credit_products")
      .select("id, name, credits, price_usd")
      .eq("active", true)
      .order("price_usd"),
    supabase
      .from("credit_transactions")
      .select("id, amount, type, description, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <CreditsPage
      balance={Number(profile?.credits_balance ?? 0)}
      products={(products ?? []).map((p) => ({
        ...p,
        credits: Number(p.credits),
        price_usd: Number(p.price_usd),
      }))}
      transactions={(transactions ?? []).map((t) => ({ ...t, amount: Number(t.amount) }))}
    />
  );
}
