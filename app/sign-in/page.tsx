import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthPage } from "@/components/AuthPage";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Sign in — Video Speed Reader",
  description: "Sign in to your Video Speed Reader account and open your dashboard.",
  openGraph: {
    title: "Sign in — Video Speed Reader",
    description: "Access your Video Speed Reader workspace.",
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

  return <AuthPage mode="sign-in" />;
}
