import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCreditsBalance } from "@/lib/credits";
import { createClient } from "@/lib/supabase/server";
import { UploadPage } from "@/views/UploadPage";

export const metadata: Metadata = {
  title: "Transcribe a video — Video Speed Reader",
  description: "Submit a video link and download its transcript.",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  // RLS limits this to the user's own jobs; the explicit filter keeps the intent obvious.
  const [{ data: jobs }, credits] = await Promise.all([
    supabase
      .from("jobs")
      .select("id, created_at, video_source_url, status")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
    getCreditsBalance(supabase, user.id),
  ]);

  return <UploadPage jobs={jobs ?? []} credits={credits} />;
}
