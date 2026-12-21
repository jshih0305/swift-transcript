import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

// Reads the signed-in user's credit balance (RLS limits profiles to their own row).
export async function getCreditsBalance(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<number> {
  const { data } = await supabase
    .from("profiles")
    .select("credits_balance")
    .eq("id", userId)
    .maybeSingle();
  return Number(data?.credits_balance ?? 0);
}
