import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { DashboardPage } from "@/views/DashboardPage";

export const metadata: Metadata = {
  title: "Your dashboard — Video Speed Reader",
  description: "Your Video Speed Reader workspace and transcription dashboard.",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  return <DashboardPage email={user.email ?? ""} />;
}
