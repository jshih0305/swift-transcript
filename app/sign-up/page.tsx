import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthPage } from "@/components/AuthPage";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Create your account — Video Speed Reader",
  description: "Create a Video Speed Reader account with your email and password.",
  openGraph: {
    title: "Create your account — Video Speed Reader",
    description: "Start turning long-form video into clean, usable transcripts.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default async function Page() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/app");

  return <AuthPage mode="sign-up" />;
}
