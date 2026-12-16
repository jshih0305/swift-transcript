import { createFileRoute, redirect } from "@tanstack/react-router";

import { AuthPage } from "@/components/AuthPage";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/signup")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/app", replace: true });
  },
  head: () => ({
    meta: [
      { title: "Create your account — Video Speed Reader" },
      { name: "description", content: "Create a Video Speed Reader account with your email and password." },
      { property: "og:title", content: "Create your account — Video Speed Reader" },
      { property: "og:description", content: "Start turning long-form video into clean, usable transcripts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignUpRoute,
});

function SignUpRoute() {
  return <AuthPage mode="sign-up" />;
}
