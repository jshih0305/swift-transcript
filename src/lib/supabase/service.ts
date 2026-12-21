import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

// Service-role client (SUPABASE_SECRET_KEY). Bypasses RLS: use it only in route handlers
// under app/api/, and always filter by the user you mean to touch.
export function createServiceClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
