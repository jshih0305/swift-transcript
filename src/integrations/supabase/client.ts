import { createClient } from "@/lib/supabase/client";

// The app's single browser Supabase client. Import it like this:
// import { supabase } from "@/integrations/supabase/client";
export const supabase = createClient();
